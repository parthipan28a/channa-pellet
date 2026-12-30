import { NextRequest, NextResponse } from "next/server";
import {
  confirmOnlinePayment,
  getOrderByRazorpayOrderId,
} from "@/lib/store";
import { apiError, handleApiError, parseBody } from "@/lib/api";
import { paymentVerifySchema } from "@/lib/validation";
import { getClientIp, rateLimit } from "@/lib/rate-limit";
import {
  fetchRazorpayPayment,
  getRazorpayConfig,
  verifyPaymentSignature,
} from "@/lib/razorpay";
import { toPaise } from "@/lib/pricing";
import { notifyOrderReceived, notifyPaymentAfterCancellation } from "@/lib/order-notifications";

export const dynamic = "force-dynamic";

/**
 * Verify the Razorpay checkout callback. The HMAC signature is verified first,
 * then the payment is cross-checked against Razorpay's API (amount + order),
 * and only then is the order marked paid. Idempotent: the webhook may also
 * deliver the same confirmation.
 */
export async function POST(req: NextRequest) {
  try {
    const config = getRazorpayConfig();
    if (!config) {
      return apiError("Online payment is not configured.", 503);
    }

    const ip = getClientIp(req);
    const limit = rateLimit(`payments:verify:${ip}`, 40, 10 * 60_000);
    if (!limit.ok) {
      return apiError("Too many verification attempts. Please wait a moment.", 429);
    }

    const body = await parseBody(req, paymentVerifySchema);

    const signatureValid = verifyPaymentSignature(config, {
      orderId: body.razorpay_order_id,
      paymentId: body.razorpay_payment_id,
      signature: body.razorpay_signature,
    });
    if (!signatureValid) {
      return apiError(
        "Payment verification failed. If money was deducted, please contact support with your order reference.",
        400
      );
    }

    const order = await getOrderByRazorpayOrderId(body.razorpay_order_id);
    if (!order) {
      return apiError("Order not found for this payment.", 404);
    }

    // Best-effort server-to-server cross-check with Razorpay.
    try {
      const payment = await fetchRazorpayPayment(config, body.razorpay_payment_id);
      if (
        payment.order_id !== body.razorpay_order_id ||
        Number(payment.amount) !== toPaise(Number(order.total))
      ) {
        console.error(
          "[payments] Payment/order mismatch:",
          body.razorpay_payment_id,
          payment.order_id,
          payment.amount,
          order.total
        );
        return apiError(
          "Payment details do not match this order. Please contact support.",
          400
        );
      }
    } catch (err) {
      console.warn(
        "[payments] Could not cross-check payment with Razorpay, relying on verified signature:",
        err instanceof Error ? err.message : err
      );
    }

    const result = await confirmOnlinePayment({
      razorpayOrderId: body.razorpay_order_id,
      razorpayPaymentId: body.razorpay_payment_id,
    });
    if (!result) {
      return apiError("Order not found for this payment.", 404);
    }

    if (result.changed) {
      if (result.cancelledAfterPayment) {
        await notifyPaymentAfterCancellation(result.order);
      } else {
        await notifyOrderReceived(result.order);
      }
    }

    return NextResponse.json({
      success: true,
      orderId: String(result.order._id),
      orderNumber: result.order.orderNumber,
      paymentStatus: result.order.paymentStatus,
      orderStatus: result.order.orderStatus,
    });
  } catch (error) {
    return handleApiError(error, "payments/razorpay/verify");
  }
}

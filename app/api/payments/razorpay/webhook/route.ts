import { NextRequest, NextResponse } from "next/server";
import {
  confirmOnlinePayment,
  getOrderByRazorpayOrderId,
  markOnlinePaymentFailed,
} from "@/lib/store";
import { apiError, handleApiError } from "@/lib/api";
import { getRazorpayConfig, verifyWebhookSignature } from "@/lib/razorpay";
import { toPaise } from "@/lib/pricing";
import { notifyOrderReceived, notifyPaymentAfterCancellation } from "@/lib/order-notifications";

export const dynamic = "force-dynamic";

const MAX_WEBHOOK_BYTES = 1_000_000;

interface RazorpayWebhookEvent {
  event?: string;
  payload?: {
    payment?: {
      entity?: {
        id?: string;
        order_id?: string;
        amount?: number;
        status?: string;
        error_description?: string;
      };
    };
    order?: {
      entity?: { id?: string };
    };
  };
}

/**
 * Razorpay webhook endpoint. Configure it in the Razorpay dashboard to point
 * at `${NEXT_PUBLIC_SITE_URL}/api/payments/razorpay/webhook` with the events
 * `payment.captured`, `order.paid` and `payment.failed`, using the same secret
 * as RAZORPAY_WEBHOOK_SECRET.
 */
export async function POST(req: NextRequest) {
  try {
    const config = getRazorpayConfig();
    const webhookSecret = config?.webhookSecret;
    if (!webhookSecret) {
      console.error("[payments] Webhook received but RAZORPAY_WEBHOOK_SECRET is not configured.");
      return apiError("Webhook is not configured.", 503);
    }

    const contentLength = Number(req.headers.get("content-length") || 0);
    if (contentLength > MAX_WEBHOOK_BYTES) {
      return apiError("Payload too large.", 413);
    }

    const rawBody = await req.text();
    if (rawBody.length > MAX_WEBHOOK_BYTES) {
      return apiError("Payload too large.", 413);
    }

    const signature = req.headers.get("x-razorpay-signature") || "";
    if (!verifyWebhookSignature(webhookSecret, rawBody, signature)) {
      return apiError("Invalid webhook signature.", 400);
    }

    let event: RazorpayWebhookEvent;
    try {
      event = JSON.parse(rawBody) as RazorpayWebhookEvent;
    } catch {
      return apiError("Invalid webhook payload.", 400);
    }

    const eventName = String(event.event || "");
    const payment = event.payload?.payment?.entity;

    if (eventName === "payment.captured" || eventName === "order.paid") {
      const razorpayOrderId =
        payment?.order_id || event.payload?.order?.entity?.id || "";
      const paymentId = payment?.id || "";

      if (!razorpayOrderId || !paymentId) {
        return NextResponse.json({ received: true, ignored: "missing_ids" });
      }

      const order = await getOrderByRazorpayOrderId(razorpayOrderId);
      if (!order) {
        console.warn("[payments] Webhook for unknown Razorpay order:", razorpayOrderId);
        return NextResponse.json({ received: true, ignored: "unknown_order" });
      }

      if (payment?.amount !== undefined && Number(payment.amount) !== toPaise(Number(order.total))) {
        console.error(
          "[payments] Webhook amount mismatch for",
          order.orderNumber,
          payment.amount,
          order.total
        );
        return NextResponse.json({ received: true, ignored: "amount_mismatch" });
      }

      const result = await confirmOnlinePayment({
        razorpayOrderId,
        razorpayPaymentId: paymentId,
      });
      if (result?.changed) {
        if (result.cancelledAfterPayment) {
          await notifyPaymentAfterCancellation(result.order);
        } else {
          await notifyOrderReceived(result.order);
        }
      }
      return NextResponse.json({ received: true });
    }

    if (eventName === "payment.failed") {
      if (payment?.order_id) {
        await markOnlinePaymentFailed({
          razorpayOrderId: payment.order_id,
          razorpayPaymentId: payment.id,
          reason: payment.error_description || "Payment failed at gateway.",
        });
      }
      return NextResponse.json({ received: true });
    }

    return NextResponse.json({ received: true, ignored: eventName || "unknown_event" });
  } catch (error) {
    return handleApiError(error, "payments/razorpay/webhook");
  }
}

import crypto from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import {
  abortPendingOrder,
  placeOrder,
  priceOrder,
  setRazorpayOrderId,
  sha256Hex,
} from "@/lib/store";
import { getSessionUser } from "@/lib/session";
import { apiError, handleApiError, parseBody } from "@/lib/api";
import { createPaymentOrderSchema } from "@/lib/validation";
import { getClientIp, rateLimit } from "@/lib/rate-limit";
import { createRazorpayOrder, getRazorpayConfig } from "@/lib/razorpay";
import { toPaise } from "@/lib/pricing";
import { STORE } from "@/lib/constants";

export const dynamic = "force-dynamic";

/**
 * Start an online payment:
 *  1. Price the cart and reserve stock by creating a Pending order.
 *  2. Create the matching Razorpay order for the server-computed total.
 *  3. Return the Razorpay checkout parameters plus a one-time cancel token.
 */
export async function POST(req: NextRequest) {
  try {
    const config = getRazorpayConfig();
    if (!config) {
      return apiError(
        "Online payment is not configured yet. Please choose Cash on Delivery.",
        503
      );
    }

    const ip = getClientIp(req);
    const limit = rateLimit(`payments:order:${ip}`, 20, 10 * 60_000);
    if (!limit.ok) {
      return apiError("Too many payment attempts. Please wait a moment and try again.", 429);
    }

    const body = await parseBody(req, createPaymentOrderSchema);
    const user = await getSessionUser(req);

    const priced = await priceOrder(body.products);
    const checkoutToken = crypto.randomBytes(32).toString("hex");

    const order = await placeOrder({
      customer: body.customer,
      items: priced.items,
      subtotal: priced.subtotal,
      shipping: priced.shipping,
      total: priced.total,
      paymentMethod: "online",
      orderStatus: "Pending",
      userId: user?.userId || null,
      checkoutTokenHash: sha256Hex(checkoutToken),
    });

    try {
      const razorpayOrder = await createRazorpayOrder(config, {
        amountPaise: toPaise(priced.total),
        receipt: String(order.orderNumber),
        notes: {
          orderNumber: String(order.orderNumber),
          orderId: String(order._id),
        },
      });

      await setRazorpayOrderId(String(order._id), razorpayOrder.id);

      return NextResponse.json(
        {
          order: {
            _id: String(order._id),
            orderNumber: order.orderNumber,
            total: order.total,
          },
          razorpay: {
            keyId: config.keyId,
            orderId: razorpayOrder.id,
            amount: razorpayOrder.amount,
            currency: razorpayOrder.currency || "INR",
            name: STORE.name,
            description: `Order ${order.orderNumber}`,
          },
          token: checkoutToken,
        },
        { status: 201 }
      );
    } catch (gatewayError) {
      console.error("[payments] Failed to create Razorpay order:", gatewayError);
      await abortPendingOrder(String(order._id), "Payment gateway initialisation failed.");
      return apiError(
        "Unable to start online payment right now. Please try again or choose Cash on Delivery.",
        502
      );
    }
  } catch (error) {
    return handleApiError(error, "payments/razorpay/order");
  }
}

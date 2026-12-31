import crypto from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { placeOrder, priceOrder, sha256Hex } from "@/lib/store";
import { getSessionUser } from "@/lib/session";
import { apiError, handleApiError, parseBody } from "@/lib/api";
import { createPaymentOrderSchema } from "@/lib/validation";
import { getClientIp, rateLimit } from "@/lib/rate-limit";
import { getWhatsappPayConfig } from "@/lib/whatsapp-pay";
import { notifyOrderReceived } from "@/lib/order-notifications";

export const dynamic = "force-dynamic";

/**
 * Start a WhatsApp Pay (UPI) order:
 *  1. Price the cart and reserve stock by creating a Pending order.
 *  2. Return a one-time checkout token so the customer can open the payment
 *     page, where the WhatsApp buttons (and UPI ID / QR code when configured)
 *     are shown.
 *
 * Payment is confirmed manually by the store owner (after verifying the UPI
 * credit), which marks the payment completed and the order Confirmed.
 */
export async function POST(req: NextRequest) {
  try {
    const config = getWhatsappPayConfig();
    if (!config) {
      return apiError(
        "WhatsApp Pay is not configured yet. Please choose Cash on Delivery.",
        503
      );
    }

    const ip = getClientIp(req);
    const limit = rateLimit(`payments:whatsapp:order:${ip}`, 20, 10 * 60_000);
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
      paymentMethod: "whatsapp",
      orderStatus: "Pending",
      userId: user?.userId || null,
      checkoutTokenHash: sha256Hex(checkoutToken),
    });

    await notifyOrderReceived(order);

    return NextResponse.json(
      {
        success: true,
        order: {
          _id: String(order._id),
          orderNumber: order.orderNumber,
          total: order.total,
        },
        token: checkoutToken,
        payment: {
          upiId: config.upiId,
          payeeName: config.payeeName,
        },
      },
      { status: 201 }
    );
  } catch (error) {
    return handleApiError(error, "payments/whatsapp/order");
  }
}

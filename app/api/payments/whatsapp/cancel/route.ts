import { NextRequest, NextResponse } from "next/server";
import { cancelPendingOnlineOrder } from "@/lib/store";
import { apiError, handleApiError, parseBody } from "@/lib/api";
import { paymentCancelSchema } from "@/lib/validation";
import { getClientIp, rateLimit } from "@/lib/rate-limit";

export const dynamic = "force-dynamic";

/**
 * Cancel an unpaid WhatsApp Pay (UPI) order and release the reserved stock.
 * Requires the one-time checkout token issued when the order was created.
 */
export async function POST(req: NextRequest) {
  try {
    const ip = getClientIp(req);
    const limit = rateLimit(`payments:cancel:${ip}`, 30, 10 * 60_000);
    if (!limit.ok) {
      return apiError("Too many requests. Please wait a moment.", 429);
    }

    const body = await parseBody(req, paymentCancelSchema);
    const result = await cancelPendingOnlineOrder({
      orderId: body.orderId,
      token: body.token,
      paymentMethod: "whatsapp",
    });

    return NextResponse.json({
      success: true,
      cancelled: result.cancelled,
      orderNumber: result.order.orderNumber,
      orderStatus: result.order.orderStatus,
      paymentStatus: result.order.paymentStatus,
    });
  } catch (error) {
    return handleApiError(error, "payments/whatsapp/cancel");
  }
}

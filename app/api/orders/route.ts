import { NextRequest, NextResponse } from "next/server";
import { getAllOrders, getUserOrders, placeOrder, priceOrder } from "@/lib/store";
import { requireUserApi, getSessionUser } from "@/lib/session";
import { apiError, handleApiError, parseBody } from "@/lib/api";
import { createCodOrderSchema } from "@/lib/validation";
import { getClientIp, rateLimit } from "@/lib/rate-limit";
import { notifyOrderReceived } from "@/lib/order-notifications";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  try {
    const user = await requireUserApi(req);
    const orders =
      user.role === "admin"
        ? await getAllOrders()
        : await getUserOrders(user.userId, user.email);
    return NextResponse.json({ orders });
  } catch (error) {
    return handleApiError(error, "orders/list");
  }
}

/**
 * Create a Cash on Delivery order. Prices, shipping, totals and stock are
 * always resolved server-side from the live catalog.
 */
export async function POST(req: NextRequest) {
  try {
    const ip = getClientIp(req);
    const limit = rateLimit(`orders:create:${ip}`, 10, 60_000);
    if (!limit.ok) {
      return apiError("Too many order attempts. Please wait a moment and try again.", 429);
    }

    const body = await parseBody(req, createCodOrderSchema);
    const user = await getSessionUser(req);

    const priced = await priceOrder(body.products);
    const order = await placeOrder({
      customer: body.customer,
      items: priced.items,
      subtotal: priced.subtotal,
      shipping: priced.shipping,
      total: priced.total,
      paymentMethod: "cod",
      orderStatus: "Confirmed",
      userId: user?.userId || null,
    });

    await notifyOrderReceived(order);

    return NextResponse.json({ success: true, order }, { status: 201 });
  } catch (error) {
    return handleApiError(error, "orders/create");
  }
}

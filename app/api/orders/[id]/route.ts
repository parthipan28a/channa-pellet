import { NextRequest, NextResponse } from "next/server";
import {
  getOrderById,
  updateOrderByAdmin,
  type OrderUpdateInput,
} from "@/lib/store";
import { requireAdminApi, requireUserApi } from "@/lib/session";
import { apiError, handleApiError, parseBody } from "@/lib/api";
import { orderUpdateSchema } from "@/lib/validation";
import { getRazorpayConfig, refundRazorpayPayment } from "@/lib/razorpay";

export const dynamic = "force-dynamic";

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await requireUserApi(req);
    const { id } = await params;
    const order = await getOrderById(id);
    if (!order) return apiError("Order not found.", 404);

    const isOwner =
      (order.user && String(order.user) === user.userId) ||
      String(order.customer?.email || "").toLowerCase() === user.email.toLowerCase();

    if (user.role !== "admin" && !isOwner) {
      return apiError("You do not have access to this order.", 403);
    }

    return NextResponse.json({ order });
  } catch (error) {
    return handleApiError(error, "orders/get");
  }
}

export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await requireAdminApi(req);
    const { id } = await params;
    const body = await parseBody(req, orderUpdateSchema);

    const current = await getOrderById(id);
    if (!current) return apiError("Order not found.", 404);

    // Cancelling a paid Razorpay order triggers an automatic refund. If the
    // refund cannot be completed it is flagged as pending so the store owner
    // can finish it from the Razorpay dashboard. Paid WhatsApp/UPI orders are
    // flagged for a manual refund by updateOrderByAdmin.
    let refund: OrderUpdateInput["refund"];
    const cancellingPaidOnline =
      body.status === "Cancelled" &&
      current.orderStatus !== "Cancelled" &&
      current.paymentMethod === "online" &&
      current.paymentStatus === "completed";

    if (cancellingPaidOnline) {
      const config = getRazorpayConfig();
      if (config && current.razorpayPaymentId) {
        try {
          const refundResult = await refundRazorpayPayment(config, {
            paymentId: String(current.razorpayPaymentId),
            notes: { orderNumber: String(current.orderNumber || "") },
          });
          refund = { status: "completed", refundId: refundResult.id };
        } catch (err) {
          console.error("[orders] Automatic refund failed:", err);
          refund = { status: "pending" };
        }
      } else {
        refund = { status: "pending" };
      }
    }

    const updated = await updateOrderByAdmin(id, { ...body, refund });
    return NextResponse.json({ order: updated });
  } catch (error) {
    return handleApiError(error, "orders/update");
  }
}

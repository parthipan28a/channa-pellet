import { NextRequest, NextResponse } from "next/server";
import {
  getNotificationById,
  getOrderById,
  updateNotificationEmailStatus,
} from "@/lib/store";
import { requireAdminApi } from "@/lib/session";
import { apiError, handleApiError } from "@/lib/api";
import { sendOrderEmails } from "@/lib/email";

export const dynamic = "force-dynamic";

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await requireAdminApi(req);
    const { id } = await params;

    const notif = await getNotificationById(id);
    if (!notif) return apiError("Notification not found.", 404);

    if (notif.emailStatus === "sent") {
      return NextResponse.json({
        success: true,
        alreadySent: true,
        emailStatus: "sent",
      });
    }

    const order = await getOrderById(notif.orderNumber || notif.orderId);
    if (!order) return apiError("Associated order not found.", 404);

    const emailRes = await sendOrderEmails(order, { sendCustomer: false });
    const nextStatus = emailRes.adminEmail.status;
    const nextError = emailRes.adminEmail.error || "";
    await updateNotificationEmailStatus(id, nextStatus, nextError);

    return NextResponse.json({
      success: nextStatus === "sent",
      emailStatus: nextStatus,
      emailError: nextError,
    });
  } catch (error) {
    return handleApiError(error, "notifications/retry");
  }
}

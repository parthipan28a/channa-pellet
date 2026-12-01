import { NextRequest, NextResponse } from "next/server";
import { getUserFromRequest } from "@/lib/auth";
import { getNotifications, getOrderById } from "@/lib/store";
import { sendOrderEmails } from "@/lib/email";
import Notification from "@/models/Notification";
import connectToDatabase from "@/lib/mongodb";

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = getUserFromRequest(req);
    if (!user || user.role !== "admin") {
      return NextResponse.json({ error: "Admin authorization required" }, { status: 403 });
    }

    const { id } = await params;
    const list = await getNotifications();
    const notif = list.find((n: any) => String(n._id) === id);
    if (!notif) {
      return NextResponse.json({ error: "Notification not found" }, { status: 404 });
    }

    if (notif.emailStatus === "sent") {
      return NextResponse.json({
        success: true,
        alreadySent: true,
        emailStatus: "sent",
      });
    }

    const order = await getOrderById(notif.orderNumber || notif.orderId);
    if (!order) {
      return NextResponse.json({ error: "Associated order not found" }, { status: 404 });
    }

    const emailRes = await sendOrderEmails(order, { sendCustomer: false });
    const nextStatus = emailRes.adminEmail.status;
    const nextError = emailRes.adminEmail.error || "";

    const { isConnected } = await connectToDatabase();
    if (isConnected && id.match(/^[0-9a-fA-F]{24}$/)) {
      await Notification.findByIdAndUpdate(id, {
        emailStatus: nextStatus,
        emailError: nextError,
      });
    } else if (global.memoryStore?.notifications) {
      const mem = global.memoryStore.notifications.find((n) => n._id === id);
      if (mem) {
        mem.emailStatus = nextStatus;
        mem.emailError = nextError;
      }
    }

    return NextResponse.json({
      success: nextStatus === "sent",
      emailStatus: nextStatus,
      emailError: nextError,
    });
  } catch (error: any) {
    return NextResponse.json({ error: error.message || "Retry failed" }, { status: 500 });
  }
}

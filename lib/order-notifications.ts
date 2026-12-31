import "server-only";

import { after } from "next/server";
import { STORE } from "./constants";
import { isEmailConfigured, sendOrderEmails, type EmailResult } from "./email";
import {
  createOrderNotification,
  updateNotificationEmailStatus,
} from "./store";

/**
 * Schedule work to run after the HTTP response has been sent (Next.js `after`).
 * Falls back to a detached promise if called outside a request scope (tests/scripts).
 */
export function runAfterResponse(task: () => Promise<unknown>): void {
  const guarded = () => {
    task().catch((err) => console.error("[background] Task failed:", err));
  };
  try {
    after(guarded);
  } catch {
    guarded();
  }
}

interface OrderLike {
  _id?: unknown;
  orderNumber?: string;
  customer?: { name?: string; email?: string };
  quantities?: number;
  total?: number;
  paymentMethod?: string;
  paymentStatus?: string;
}

/**
 * Create the admin in-app notification for a newly confirmed/paid order and
 * dispatch emails in the background. Never throws into the order request.
 */
export async function notifyOrderReceived(order: OrderLike): Promise<void> {
  let notificationId: string | null = null;

  try {
    const methodLabel =
      order.paymentMethod === "online"
        ? "Paid online"
        : order.paymentMethod === "whatsapp"
          ? "WhatsApp Pay (UPI) — awaiting confirmation"
          : "Cash on Delivery";
    const notification = await createOrderNotification({
      type: "new_order",
      orderId: String(order._id || ""),
      orderNumber: order.orderNumber,
      title: `New Order ${order.orderNumber || ""}`.trim(),
      message: `${order.customer?.name || "Customer"} ordered ${order.quantities || 0} unit(s) · ${STORE.currency}${order.total || 0} · ${methodLabel}`,
      customerName: order.customer?.name || "",
      amount: order.total || 0,
      isRead: false,
      emailStatus: isEmailConfigured() ? "pending" : "skipped_unconfigured",
      emailError: isEmailConfigured() ? "" : "Email service is not configured.",
    });
    notificationId = notification?._id ? String(notification._id) : null;
  } catch (err) {
    console.error("[notifications] Failed to create order notification:", err);
  }

  const orderSnapshot = { ...order };
  runAfterResponse(async () => {
    const emailResult: { adminEmail: EmailResult } = await sendOrderEmails(orderSnapshot, {
      sendCustomer: true,
    });
    if (notificationId) {
      await updateNotificationEmailStatus(
        notificationId,
        emailResult.adminEmail.status,
        emailResult.adminEmail.error || ""
      );
    }
  });
}

/**
 * Alert the admin when a payment succeeds after the order was already
 * cancelled (the payment is kept, the order stays cancelled and a refund is
 * flagged as pending). No customer email is sent for this case.
 */
export async function notifyPaymentAfterCancellation(order: OrderLike): Promise<void> {
  try {
    await createOrderNotification({
      type: "system",
      orderId: String(order._id || ""),
      orderNumber: order.orderNumber,
      title: `Refund needed: ${order.orderNumber || "order"}`,
      message: `${order.customer?.name || "Customer"} paid ${STORE.currency}${order.total || 0} after the order was cancelled. Refund the payment from the Razorpay dashboard, then mark the refund completed in the order panel.`,
      customerName: order.customer?.name || "",
      amount: order.total || 0,
      isRead: false,
      emailStatus: "skipped_unconfigured",
      emailError: "Action required: refund the payment from the Razorpay dashboard.",
    });
  } catch (err) {
    console.error("[notifications] Failed to create late-payment notification:", err);
  }
}

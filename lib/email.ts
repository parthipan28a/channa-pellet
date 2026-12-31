import { STORE, getPaymentMethodLabel } from "./constants";

export interface EmailResult {
  status: "sent" | "failed" | "skipped_unconfigured";
  providerId?: string;
  error?: string;
}

const RESEND_ENDPOINT = "https://api.resend.com/emails";
const EMAIL_TIMEOUT_MS = 8000;

function escapeHtml(str: unknown): string {
  return String(str ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function getAdminEmail(): string | undefined {
  return process.env.ADMIN_NOTIFICATION_EMAIL || process.env.ADMIN_EMAIL || undefined;
}

export function isEmailConfigured(): boolean {
  return Boolean(process.env.RESEND_API_KEY && getAdminEmail());
}

interface SendEmailInput {
  to: string;
  subject: string;
  html: string;
  replyTo?: string;
}

async function sendViaResend({ to, subject, html, replyTo }: SendEmailInput): Promise<EmailResult> {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    return { status: "skipped_unconfigured", error: "RESEND_API_KEY is not configured." };
  }

  const from = process.env.EMAIL_FROM || `${STORE.name} <onboarding@resend.dev>`;

  try {
    const res = await fetch(RESEND_ENDPOINT, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from,
        to: [to],
        subject,
        html,
        ...(replyTo ? { reply_to: replyTo } : {}),
      }),
      signal: AbortSignal.timeout(EMAIL_TIMEOUT_MS),
    });

    if (!res.ok) {
      const errBody = await res.text().catch(() => "");
      console.error(`[Email] Resend rejected message (${res.status}):`, errBody.slice(0, 500));
      return { status: "failed", error: `Resend API ${res.status}` };
    }

    const data = (await res.json().catch(() => ({}))) as { id?: string };
    return { status: "sent", providerId: data?.id };
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Unknown email error";
    console.error("[Email] Network/dispatch error:", message);
    return { status: "failed", error: message };
  }
}

function buildItemsRows(order: Record<string, any>): string {
  const currency = STORE.currency;
  return (Array.isArray(order.products) ? order.products : [])
    .map(
      (item: any) => `<tr>
        <td style="padding:8px;border-bottom:1px solid #1e293b;">${escapeHtml(item.name)} (${escapeHtml(item.weight || "250g")})</td>
        <td style="padding:8px;border-bottom:1px solid #1e293b;text-align:center;">${Number(item.quantity) || 0}</td>
        <td style="padding:8px;border-bottom:1px solid #1e293b;text-align:right;">${escapeHtml(currency)}${Number(item.price) * Number(item.quantity)}</td>
      </tr>`
    )
    .join("");
}

export async function sendOrderEmails(
  order: Record<string, any>,
  options: { sendCustomer?: boolean } = { sendCustomer: true }
): Promise<{ adminEmail: EmailResult; customerEmail: EmailResult }> {
  const siteUrl = STORE.siteUrl;
  const adminTo = getAdminEmail();
  const currency = STORE.currency;
  const itemsRows = buildItemsRows(order);

  const orderDate = new Date(order.createdAt || Date.now()).toLocaleString("en-IN", {
    timeZone: "Asia/Kolkata",
  });
  const addressLine = [
    order.customer?.address,
    order.customer?.city,
    order.customer?.state,
    order.customer?.pincode,
  ]
    .filter(Boolean)
    .map(escapeHtml)
    .join(", ");

  const adminHtml = `
    <div style="font-family:Arial,sans-serif;background:#040914;color:#f8fafc;padding:24px;border-radius:12px;">
      <h2 style="color:#00e5ff;margin-top:0;">New Order Received — ${escapeHtml(order.orderNumber)}</h2>
      <p style="color:#cbd5e1;font-size:14px;">A new customer order has been placed on ${escapeHtml(STORE.name)}.</p>
      <p><strong>Order ID:</strong> ${escapeHtml(order.orderNumber)}<br/>
      <strong>Order Date:</strong> ${escapeHtml(orderDate)}<br/>
      <strong>Order Status:</strong> ${escapeHtml(order.orderStatus || "Confirmed")}<br/>
      <strong>Payment Method:</strong> ${escapeHtml(getPaymentMethodLabel(String(order.paymentMethod || "cod")))}<br/>
      <strong>Payment Status:</strong> ${escapeHtml(order.paymentStatus || "pending")}</p>
      <h3 style="color:#fbbf24;">Customer &amp; Shipping Details</h3>
      <p><strong>Name:</strong> ${escapeHtml(order.customer?.name)}<br/>
      <strong>Email:</strong> ${escapeHtml(order.customer?.email)}<br/>
      <strong>Phone:</strong> ${escapeHtml(order.customer?.phone)}<br/>
      <strong>Shipping Address:</strong> ${addressLine}</p>
      ${order.customer?.notes ? `<p><strong>Notes:</strong> ${escapeHtml(order.customer.notes)}</p>` : ""}
      <h3 style="color:#fbbf24;">Ordered Products</h3>
      <table style="width:100%;border-collapse:collapse;color:#f8fafc;font-size:14px;">
        <thead>
          <tr style="background:#0f172a;">
            <th style="padding:8px;text-align:left;">Product</th>
            <th style="padding:8px;text-align:center;">Qty</th>
            <th style="padding:8px;text-align:right;">Subtotal</th>
          </tr>
        </thead>
        <tbody>${itemsRows}</tbody>
      </table>
      <p style="font-size:14px;margin-top:12px;">Subtotal: ${escapeHtml(currency)}${Number(order.subtotal) || 0} &nbsp;|&nbsp; Shipping: ${
        Number(order.shipping) === 0 ? "FREE" : `${escapeHtml(currency)}${Number(order.shipping) || 0}`
      }</p>
      <p style="font-size:16px;margin-top:8px;"><strong>Total Amount:</strong> ${escapeHtml(currency)}${Number(order.total) || 0}</p>
      <p style="margin-top:20px;">
        <a href="${escapeHtml(siteUrl)}/admin/orders?search=${encodeURIComponent(String(order.orderNumber || ""))}" style="background:#00e5ff;color:#020408;padding:10px 18px;border-radius:8px;text-decoration:none;font-weight:bold;">
          Open Admin Orders Dashboard
        </a>
      </p>
    </div>
  `;

  const awaitingUpi =
    order.paymentMethod === "whatsapp" && order.paymentStatus !== "completed";
  const customerHeading = awaitingUpi
    ? `Order Placed — Payment Pending — ${escapeHtml(order.orderNumber)}`
    : `Order Confirmed — ${escapeHtml(order.orderNumber)}`;
  const customerNote = awaitingUpi
    ? `<p style="color:#fbbf24;font-size:13px;">Your order is reserved. Please pay via UPI from the order page and send the payment screenshot on WhatsApp — we confirm your order as soon as the payment is received.</p>`
    : "";

  const customerHtml = `
    <div style="font-family:Arial,sans-serif;background:#040914;color:#f8fafc;padding:24px;border-radius:12px;">
      <h2 style="color:#00e5ff;margin-top:0;">${customerHeading}</h2>
      <p>Hi ${escapeHtml(order.customer?.name)}, thank you for ordering from <strong>${escapeHtml(STORE.name)}</strong>!</p>
      ${customerNote}
      <p><strong>Order ID:</strong> ${escapeHtml(order.orderNumber)}<br/>
      <strong>Order Status:</strong> ${escapeHtml(order.orderStatus || "Confirmed")}<br/>
      <strong>Payment Method:</strong> ${escapeHtml(getPaymentMethodLabel(String(order.paymentMethod || "cod")))}<br/>
      <strong>Payment Status:</strong> ${escapeHtml(order.paymentStatus || "pending")}</p>
      <table style="width:100%;border-collapse:collapse;color:#f8fafc;font-size:14px;margin-top:12px;">
        <thead>
          <tr style="background:#0f172a;">
            <th style="padding:8px;text-align:left;">Product</th>
            <th style="padding:8px;text-align:center;">Qty</th>
            <th style="padding:8px;text-align:right;">Subtotal</th>
          </tr>
        </thead>
        <tbody>${itemsRows}</tbody>
      </table>
      <p style="font-size:16px;margin-top:16px;"><strong>Total Amount:</strong> ${escapeHtml(currency)}${Number(order.total) || 0}</p>
      <p style="color:#94a3b8;font-size:12px;margin-top:20px;">
        Track your order anytime at <a href="${escapeHtml(siteUrl)}/account/orders" style="color:#00e5ff;">${escapeHtml(siteUrl)}/account/orders</a>
      </p>
    </div>
  `;

  let customerEmail: EmailResult = {
    status: "skipped_unconfigured",
    error: "Customer email skipped or not provided.",
  };

  const sendCustomer = options.sendCustomer !== false && Boolean(order.customer?.email);

  const [adminEmail, customerResult] = await Promise.all([
    adminTo
      ? sendViaResend({
          to: adminTo,
          subject: `[${STORE.name}] New Order ${order.orderNumber} (${currency}${Number(order.total) || 0})`,
          html: adminHtml,
        })
      : Promise.resolve<EmailResult>({
          status: "skipped_unconfigured",
          error: "ADMIN_NOTIFICATION_EMAIL / ADMIN_EMAIL is not configured.",
        }),
    sendCustomer
      ? sendViaResend({
          to: String(order.customer.email),
          subject: awaitingUpi
            ? `Order Placed — Payment Pending: ${order.orderNumber} — ${STORE.name}`
            : `Order Confirmed: ${order.orderNumber} — ${STORE.name}`,
          html: customerHtml,
          replyTo: adminTo,
        })
      : Promise.resolve<EmailResult>(customerEmail),
  ]);

  customerEmail = customerResult;
  console.info(`[Email] Order ${order.orderNumber}: admin=${adminEmail.status}, customer=${customerEmail.status}`);

  return { adminEmail, customerEmail };
}

export async function sendContactEmail(input: {
  name: string;
  email: string;
  subject: string;
  message: string;
}): Promise<EmailResult> {
  const adminTo = getAdminEmail();
  if (!adminTo) {
    return { status: "skipped_unconfigured", error: "Admin notification email is not configured." };
  }

  const html = `
    <div style="font-family:Arial,sans-serif;background:#040914;color:#f8fafc;padding:24px;border-radius:12px;">
      <h2 style="color:#00e5ff;margin-top:0;">New Contact Enquiry — ${escapeHtml(input.subject)}</h2>
      <p><strong>Name:</strong> ${escapeHtml(input.name)}<br/>
      <strong>Email:</strong> ${escapeHtml(input.email)}</p>
      <p style="white-space:pre-wrap;color:#cbd5e1;">${escapeHtml(input.message)}</p>
    </div>
  `;

  return sendViaResend({
    to: adminTo,
    subject: `[${STORE.name}] Contact: ${input.subject}`,
    html,
    replyTo: input.email,
  });
}

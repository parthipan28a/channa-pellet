interface EmailResult {
  status: "sent" | "failed" | "skipped_unconfigured";
  error?: string;
}

function escapeHtml(str: string): string {
  return String(str || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

async function sendViaResend(to: string, subject: string, html: string): Promise<EmailResult> {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    return { status: "skipped_unconfigured", error: "RESEND_API_KEY is not configured." };
  }

  const from = process.env.EMAIL_FROM || "CHANNA PELLET <onboarding@resend.dev>";

  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ from, to: [to], subject, html }),
    });

    if (!res.ok) {
      const errBody = await res.text();
      return { status: "failed", error: `Resend API ${res.status}: ${errBody}` };
    }

    return { status: "sent" };
  } catch (err: any) {
    return { status: "failed", error: err?.message || "Unknown email error" };
  }
}

export async function sendOrderEmails(order: any): Promise<{
  adminEmail: EmailResult;
  customerEmail: EmailResult;
}> {
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
  const adminTo = process.env.ADMIN_NOTIFICATION_EMAIL || process.env.ADMIN_EMAIL;
  const currency = process.env.NEXT_PUBLIC_STORE_CURRENCY || "₹";

  const itemsRows = (order.products || [])
    .map(
      (item: any) =>
        `<tr>
          <td style="padding:8px;border-bottom:1px solid #1e293b;">${escapeHtml(item.name)} (${escapeHtml(item.weight || "100g")})</td>
          <td style="padding:8px;border-bottom:1px solid #1e293b;text-align:center;">${Number(item.quantity)}</td>
          <td style="padding:8px;border-bottom:1px solid #1e293b;text-align:right;">${currency}${Number(item.price) * Number(item.quantity)}</td>
        </tr>`
    )
    .join("");

  const orderDate = new Date(order.createdAt || Date.now()).toLocaleString("en-IN");
  const addressLine = [
    order.customer?.address,
    order.customer?.city,
    order.customer?.state,
    order.customer?.pincode,
  ]
    .filter(Boolean)
    .map(escapeHtml)
    .join(", ");

  let adminEmail: EmailResult = {
    status: "skipped_unconfigured",
    error: "ADMIN_NOTIFICATION_EMAIL / ADMIN_EMAIL is not configured.",
  };

  if (adminTo) {
    const adminHtml = `
      <div style="font-family:Arial,sans-serif;background:#040914;color:#f8fafc;padding:24px;border-radius:12px;">
        <h2 style="color:#00e5ff;margin-top:0;">New Order Received — ${escapeHtml(order.orderNumber)}</h2>
        <p style="color:#cbd5e1;font-size:14px;">A new customer order has been placed on CHANNA PELLET.</p>
        <p><strong>Order Date:</strong> ${escapeHtml(orderDate)}<br/>
        <strong>Order Status:</strong> ${escapeHtml(order.orderStatus)}<br/>
        <strong>Payment Method:</strong> ${escapeHtml((order.paymentMethod || "cod").toUpperCase())}</p>
        <h3 style="color:#fbbf24;">Customer &amp; Shipping Details</h3>
        <p><strong>Name:</strong> ${escapeHtml(order.customer?.name)}<br/>
        <strong>Email:</strong> ${escapeHtml(order.customer?.email)}<br/>
        <strong>Phone:</strong> ${escapeHtml(order.customer?.phone)}<br/>
        <strong>Address:</strong> ${addressLine}</p>
        <h3 style="color:#fbbf24;">Ordered Items</h3>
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
        <p style="font-size:16px;margin-top:16px;"><strong>Total Amount:</strong> ${currency}${Number(order.total)}</p>
        <p style="margin-top:20px;">
          <a href="${siteUrl}/admin/orders" style="background:#00e5ff;color:#020408;padding:10px 18px;border-radius:8px;text-decoration:none;font-weight:bold;">
            Open Admin Orders Dashboard
          </a>
        </p>
      </div>
    `;
    adminEmail = await sendViaResend(
      adminTo,
      `[CHANNA PELLET] New Order ${order.orderNumber} (${currency}${order.total})`,
      adminHtml
    );
  }

  let customerEmail: EmailResult = {
    status: "skipped_unconfigured",
    error: "Customer email not provided.",
  };

  if (order.customer?.email) {
    const customerHtml = `
      <div style="font-family:Arial,sans-serif;background:#040914;color:#f8fafc;padding:24px;border-radius:12px;">
        <h2 style="color:#00e5ff;margin-top:0;">Order Confirmed — ${escapeHtml(order.orderNumber)}</h2>
        <p>Hi ${escapeHtml(order.customer?.name)}, thank you for ordering from <strong>CHANNA PELLET</strong>!</p>
        <p><strong>Order Status:</strong> ${escapeHtml(order.orderStatus)}<br/>
        <strong>Payment Method:</strong> ${escapeHtml((order.paymentMethod || "cod").toUpperCase())}</p>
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
        <p style="font-size:16px;margin-top:16px;"><strong>Total Amount:</strong> ${currency}${Number(order.total)}</p>
        <p style="color:#94a3b8;font-size:12px;margin-top:20px;">
          Track your order anytime at <a href="${siteUrl}/account/orders" style="color:#00e5ff;">${siteUrl}/account/orders</a>
        </p>
      </div>
    `;
    customerEmail = await sendViaResend(
      order.customer.email,
      `Order Confirmed: ${order.orderNumber} — CHANNA PELLET`,
      customerHtml
    );
  }

  return { adminEmail, customerEmail };
}

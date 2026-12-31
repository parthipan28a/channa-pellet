/**
 * WhatsApp Pay (UPI) helpers.
 *
 * Flow: the store reserves the order and the customer pays via UPI, then sends
 * the payment screenshot to the store's WhatsApp. When WHATSAPP_PAY_UPI_ID is
 * configured the payment page shows the UPI ID, deep link and QR code. Without
 * it, the customer opens WhatsApp with the order details and the store shares
 * its UPI ID / QR code in the chat. The store owner verifies the credit and
 * marks the order as paid in the admin panel.
 *
 * This module is safe to import from both server and client code — it does
 * not touch the database or any server-only APIs.
 */

export interface WhatsappPayConfig {
  /** Store WhatsApp number in international format without "+", e.g. 919876543210. */
  number: string;
  /** UPI ID that receives customer payments, e.g. yourname@ybl. Null when not configured. */
  upiId: string | null;
  /** Payee name shown in the customer's UPI app. */
  payeeName: string;
}

const UPI_ID_REGEX = /^[a-zA-Z0-9._-]{2,256}@[a-zA-Z][a-zA-Z0-9]{1,64}$/;
const DEFAULT_PAYEE_NAME = "CHANNA PELLET";

/**
 * Normalize a phone number for wa.me links.
 * Accepts local 10-digit Indian numbers, 0-prefixed numbers and full
 * international numbers (with or without "+" / spaces / dashes).
 */
export function normalizeWhatsappNumber(input: string): string | null {
  const digits = String(input || "").replace(/\D/g, "");
  if (!digits) return null;

  let normalized = digits;
  if (normalized.length === 10) {
    normalized = `91${normalized}`;
  } else if (normalized.length === 11 && normalized.startsWith("0")) {
    normalized = `91${normalized.slice(1)}`;
  } else if (normalized.length === 12 && normalized.startsWith("0")) {
    normalized = normalized.slice(1);
  }

  if (normalized.length < 10 || normalized.length > 15) return null;
  if (normalized.startsWith("0")) return null;
  return normalized;
}

export function normalizeUpiId(input: string): string {
  return String(input || "").trim();
}

export function isValidUpiId(input: string): boolean {
  return UPI_ID_REGEX.test(normalizeUpiId(input));
}

/**
 * Reads the runtime environment. A valid WhatsApp number is enough to enable
 * WhatsApp Pay: when no valid UPI ID is configured, the payment page switches
 * to chat mode and the store shares its UPI ID / QR code on WhatsApp.
 */
export function getWhatsappPayConfig(): WhatsappPayConfig | null {
  const number = normalizeWhatsappNumber(process.env.WHATSAPP_PAY_NUMBER || "");
  const rawUpiId = normalizeUpiId(process.env.WHATSAPP_PAY_UPI_ID || "");
  const upiId = rawUpiId && isValidUpiId(rawUpiId) ? rawUpiId : null;
  const payeeName =
    String(process.env.WHATSAPP_PAY_PAYEE_NAME || DEFAULT_PAYEE_NAME)
      .trim()
      .slice(0, 60) || DEFAULT_PAYEE_NAME;

  if (!number) return null;
  return { number, upiId, payeeName };
}

export function isWhatsappPayConfigured(): boolean {
  return getWhatsappPayConfig() !== null;
}

/**
 * Build a UPI deep link that opens GPay / PhonePe / Paytm / any UPI app with
 * the payee, amount and order reference pre-filled.
 */
export function buildUpiPaymentUrl(input: {
  upiId: string;
  payeeName: string;
  amount: number;
  orderNumber: string;
}): string {
  const params = [
    `pa=${encodeURIComponent(input.upiId)}`,
    `pn=${encodeURIComponent(input.payeeName)}`,
    `am=${encodeURIComponent(Number(input.amount).toFixed(2))}`,
    "cu=INR",
    `tn=${encodeURIComponent(`Order ${input.orderNumber}`)}`,
  ];
  return `upi://pay?${params.join("&")}`;
}

export function buildWhatsappUrl(number: string, message: string): string {
  const digits = String(number || "").replace(/\D/g, "");
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
}

export interface WhatsappOrderMessageInput {
  orderNumber: string;
  customerName: string;
  items: Array<{ name: string; quantity: number }>;
  total: number;
  currency?: string;
  upiId?: string | null;
  paymentLink?: string | null;
}

/** Pre-filled WhatsApp message the customer sends to the store with the order. */
export function buildOrderWhatsappMessage(input: WhatsappOrderMessageInput): string {
  const currency = input.currency || "₹";
  const items =
    input.items.length > 0
      ? input.items.map((item) => `${item.name} x ${item.quantity}`).join(", ")
      : "Order items as per website";

  const lines = [
    `Hi, I want to pay for my order on the website.`,
    ``,
    `Order: ${input.orderNumber}`,
    `Name: ${input.customerName}`,
    `Items: ${items}`,
    `Total: ${currency}${input.total}`,
    ``,
  ];
  if (input.upiId) {
    lines.push(
      `I will pay ${currency}${input.total} via UPI to ${input.upiId} and share the payment screenshot here.`
    );
  } else {
    lines.push(
      `Please share the UPI ID / QR code so I can pay ${currency}${input.total}. I will share the payment screenshot here.`
    );
  }
  if (input.paymentLink) {
    lines.push(`Payment page: ${input.paymentLink}`);
  }
  return lines.join("\n");
}

/** Pre-filled WhatsApp message sent after the customer has paid via UPI. */
export function buildPaymentSentWhatsappMessage(input: {
  orderNumber: string;
  customerName: string;
  total: number;
  currency?: string;
}): string {
  const currency = input.currency || "₹";
  return [
    `Hi, I have paid ${currency}${input.total} for order ${input.orderNumber} via UPI.`,
    `Name: ${input.customerName}`,
    `I am sending the payment screenshot here. Please confirm my order.`,
  ].join("\n");
}

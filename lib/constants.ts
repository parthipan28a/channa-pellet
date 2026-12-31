export const STORE = {
  name: "CHANNA PELLET",
  brand: "Channa Spectrum",
  currency: process.env.NEXT_PUBLIC_STORE_CURRENCY || "₹",
  supportEmail: "support@channapellet.com",
  siteUrl: (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(/\/$/, ""),
  freeShippingThreshold: 500,
  flatShippingFee: 60,
  maxQtyPerItem: 50,
  maxDistinctItems: 20,
} as const;

export const ORDER_STATUSES = [
  "Pending",
  "Confirmed",
  "Processing",
  "Shipped",
  "Delivered",
  "Cancelled",
] as const;

export type OrderStatus = (typeof ORDER_STATUSES)[number];

/**
 * Allowed order status transitions. Terminal states have no outgoing transitions.
 * Pending is used for online orders until payment is confirmed.
 */
export const ORDER_STATUS_TRANSITIONS: Record<OrderStatus, readonly OrderStatus[]> = {
  Pending: ["Confirmed", "Cancelled"],
  Confirmed: ["Processing", "Cancelled"],
  Processing: ["Shipped", "Cancelled"],
  Shipped: ["Delivered"],
  Delivered: [],
  Cancelled: [],
};

export function isValidOrderStatus(value: string): value is OrderStatus {
  return (ORDER_STATUSES as readonly string[]).includes(value);
}

export function canTransitionOrderStatus(from: OrderStatus, to: OrderStatus): boolean {
  if (from === to) return true;
  return ORDER_STATUS_TRANSITIONS[from]?.includes(to) ?? false;
}

export const PAYMENT_STATUSES = ["pending", "completed", "failed"] as const;
export type PaymentStatus = (typeof PAYMENT_STATUSES)[number];

export const PAYMENT_METHODS = ["cod", "online", "whatsapp"] as const;
export type PaymentMethod = (typeof PAYMENT_METHODS)[number];

/** Human-readable payment method labels used across UI, emails and admin. */
export function getPaymentMethodLabel(method: string | undefined): string {
  if (method === "online") return "Online (Razorpay)";
  if (method === "whatsapp") return "WhatsApp Pay (UPI)";
  return "Cash on Delivery";
}

export function getPaymentMethodShortLabel(method: string | undefined): string {
  if (method === "online") return "Online";
  if (method === "whatsapp") return "WhatsApp UPI";
  return "COD";
}

/** True for payment methods that are paid before delivery (Razorpay or UPI). */
export function isPrepaidPaymentMethod(method: string | undefined): boolean {
  return method === "online" || method === "whatsapp";
}

export const LOW_STOCK_THRESHOLD = 15;

/** Product slugs that are permanently linked to the built-in catalog details. */
export const PRIMARY_PRODUCT_SLUG = "channa-pellet";

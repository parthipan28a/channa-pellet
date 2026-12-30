import {
  STORE,
  type OrderStatus,
} from "./constants";

export const FREE_SHIPPING_THRESHOLD = STORE.freeShippingThreshold;
export const FLAT_SHIPPING_FEE = STORE.flatShippingFee;
export const MAX_QTY_PER_ITEM = STORE.maxQtyPerItem;
export const MAX_DISTINCT_ITEMS = STORE.maxDistinctItems;

/** Convert rupees to integer paise (avoids floating point drift). */
export function toPaise(rupees: number): number {
  return Math.round(Number(rupees) * 100);
}

/** Convert integer paise back to rupees. */
export function fromPaise(paise: number): number {
  return Math.round(Number(paise)) / 100;
}

/**
 * Shipping fee in rupees for a given subtotal. Single source of truth used by
 * both the client cart and the server order pricing.
 */
export function calculateShipping(subtotal: number): number {
  const subtotalPaise = toPaise(Math.max(0, subtotal));
  if (subtotalPaise <= 0) return 0;
  return subtotalPaise >= toPaise(FREE_SHIPPING_THRESHOLD) ? 0 : FLAT_SHIPPING_FEE;
}

export interface PricedLine {
  price: number;
  quantity: number;
}

export interface OrderTotals {
  subtotal: number;
  shipping: number;
  total: number;
  itemCount: number;
}

/** Compute order totals in integer paise so client and server always agree. */
export function calculateTotals(lines: readonly PricedLine[]): OrderTotals {
  let subtotalPaise = 0;
  let itemCount = 0;

  for (const line of lines) {
    const quantity = Math.max(0, Math.floor(Number(line.quantity) || 0));
    subtotalPaise += toPaise(Number(line.price) || 0) * quantity;
    itemCount += quantity;
  }

  const shippingPaise =
    subtotalPaise <= 0 || subtotalPaise >= toPaise(FREE_SHIPPING_THRESHOLD)
      ? 0
      : toPaise(FLAT_SHIPPING_FEE);

  return {
    subtotal: fromPaise(subtotalPaise),
    shipping: fromPaise(shippingPaise),
    total: fromPaise(subtotalPaise + shippingPaise),
    itemCount,
  };
}

export function formatCurrency(amount: number, currency = STORE.currency): string {
  return `${currency}${Number(amount || 0).toLocaleString("en-IN")}`;
}

export function isOrderStatusTransitionAllowed(from: OrderStatus, to: OrderStatus): boolean {
  const transitions: Record<OrderStatus, readonly OrderStatus[]> = {
    Pending: ["Confirmed", "Cancelled"],
    Confirmed: ["Processing", "Cancelled"],
    Processing: ["Shipped", "Cancelled"],
    Shipped: ["Delivered"],
    Delivered: [],
    Cancelled: [],
  };
  if (from === to) return true;
  return transitions[from]?.includes(to) ?? false;
}

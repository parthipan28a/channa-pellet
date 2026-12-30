import { describe, expect, it } from "vitest";
import {
  FLAT_SHIPPING_FEE,
  FREE_SHIPPING_THRESHOLD,
  calculateShipping,
  calculateTotals,
  formatCurrency,
  fromPaise,
  toPaise,
} from "@/lib/pricing";
import {
  ORDER_STATUS_TRANSITIONS,
  canTransitionOrderStatus,
  isValidOrderStatus,
} from "@/lib/constants";

describe("pricing constants", () => {
  it("charges ₹60 below ₹500 and ships free from ₹500", () => {
    expect(FLAT_SHIPPING_FEE).toBe(60);
    expect(FREE_SHIPPING_THRESHOLD).toBe(500);
  });
});

describe("toPaise / fromPaise", () => {
  it("avoids floating point drift", () => {
    expect(toPaise(299.1)).toBe(29910);
    expect(toPaise(0.1 + 0.2)).toBe(30);
    expect(fromPaise(29910)).toBe(299.1);
  });
});

describe("calculateShipping", () => {
  it("is free for empty or zero subtotals", () => {
    expect(calculateShipping(0)).toBe(0);
    expect(calculateShipping(-50)).toBe(0);
  });

  it("charges the flat fee below the threshold", () => {
    expect(calculateShipping(1)).toBe(60);
    expect(calculateShipping(299)).toBe(60);
    expect(calculateShipping(499.99)).toBe(60);
  });

  it("is free at or above the threshold", () => {
    expect(calculateShipping(500)).toBe(0);
    expect(calculateShipping(798)).toBe(0);
  });
});

describe("calculateTotals", () => {
  it("prices a single 250g pack with shipping", () => {
    const totals = calculateTotals([{ price: 299, quantity: 1 }]);
    expect(totals).toEqual({ subtotal: 299, shipping: 60, total: 359, itemCount: 1 });
  });

  it("gives free shipping for two packs (₹598)", () => {
    const totals = calculateTotals([{ price: 299, quantity: 2 }]);
    expect(totals).toEqual({ subtotal: 598, shipping: 0, total: 598, itemCount: 2 });
  });

  it("gives free shipping exactly at the ₹500 boundary", () => {
    const totals = calculateTotals([{ price: 250, quantity: 2 }]);
    expect(totals).toEqual({ subtotal: 500, shipping: 0, total: 500, itemCount: 2 });
  });

  it("aggregates multiple lines and ignores invalid quantities", () => {
    const totals = calculateTotals([
      { price: 199.5, quantity: 2 },
      { price: 100, quantity: 0 },
      { price: 10, quantity: -3 },
    ]);
    expect(totals.subtotal).toBe(399);
    expect(totals.shipping).toBe(60);
    expect(totals.total).toBe(459);
    expect(totals.itemCount).toBe(2);
  });

  it("returns zero totals for an empty cart", () => {
    expect(calculateTotals([])).toEqual({ subtotal: 0, shipping: 0, total: 0, itemCount: 0 });
  });
});

describe("formatCurrency", () => {
  it("formats with the rupee symbol and Indian grouping", () => {
    expect(formatCurrency(359)).toBe("₹359");
    expect(formatCurrency(123456)).toBe("₹1,23,456");
    expect(formatCurrency(0)).toBe("₹0");
  });
});

describe("order status transitions", () => {
  it("allows the happy path", () => {
    expect(canTransitionOrderStatus("Pending", "Confirmed")).toBe(true);
    expect(canTransitionOrderStatus("Confirmed", "Processing")).toBe(true);
    expect(canTransitionOrderStatus("Processing", "Shipped")).toBe(true);
    expect(canTransitionOrderStatus("Shipped", "Delivered")).toBe(true);
  });

  it("allows no-op transitions to the same status", () => {
    expect(canTransitionOrderStatus("Delivered", "Delivered")).toBe(true);
  });

  it("blocks skipping steps and leaving terminal states", () => {
    expect(canTransitionOrderStatus("Pending", "Shipped")).toBe(false);
    expect(canTransitionOrderStatus("Delivered", "Cancelled")).toBe(false);
    expect(canTransitionOrderStatus("Delivered", "Pending")).toBe(false);
    expect(canTransitionOrderStatus("Cancelled", "Confirmed")).toBe(false);
    expect(ORDER_STATUS_TRANSITIONS.Shipped).not.toContain("Cancelled");
  });

  it("validates status strings", () => {
    expect(isValidOrderStatus("Processing")).toBe(true);
    expect(isValidOrderStatus("Refunded")).toBe(false);
  });
});

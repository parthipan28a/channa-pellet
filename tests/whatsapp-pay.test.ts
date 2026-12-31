import { afterEach, describe, expect, it, vi } from "vitest";
import {
  buildOrderWhatsappMessage,
  buildPaymentSentWhatsappMessage,
  buildUpiPaymentUrl,
  buildWhatsappUrl,
  getWhatsappPayConfig,
  isValidUpiId,
  normalizeWhatsappNumber,
} from "@/lib/whatsapp-pay";

afterEach(() => {
  vi.unstubAllEnvs();
});

describe("WhatsApp Pay helpers", () => {
  it("normalizes Indian and international WhatsApp numbers", () => {
    expect(normalizeWhatsappNumber("98765 43210")).toBe("919876543210");
    expect(normalizeWhatsappNumber("+91 98765-43210")).toBe("919876543210");
    expect(normalizeWhatsappNumber("09876543210")).toBe("919876543210");
    expect(normalizeWhatsappNumber("+1 415 555 2671")).toBe("14155552671");
    expect(normalizeWhatsappNumber("")).toBeNull();
    expect(normalizeWhatsappNumber("12345")).toBeNull();
    expect(normalizeWhatsappNumber("1234567890123456")).toBeNull();
  });

  it("validates UPI IDs", () => {
    expect(isValidUpiId("channapellet@ybl")).toBe(true);
    expect(isValidUpiId("9876543210@upi")).toBe(true);
    expect(isValidUpiId("name@okhdfcbank")).toBe(true);
    expect(isValidUpiId("not-a-upi-id")).toBe(false);
    expect(isValidUpiId("bad@")).toBe(false);
    expect(isValidUpiId("@ybl")).toBe(false);
    expect(isValidUpiId("")).toBe(false);
  });

  it("requires a WhatsApp number to enable WhatsApp Pay", () => {
    vi.stubEnv("WHATSAPP_PAY_NUMBER", "");
    vi.stubEnv("WHATSAPP_PAY_UPI_ID", "");
    expect(getWhatsappPayConfig()).toBeNull();

    vi.stubEnv("WHATSAPP_PAY_UPI_ID", "channapellet@ybl");
    expect(getWhatsappPayConfig()).toBeNull();
  });

  it("enables chat-only mode when no UPI ID is configured", () => {
    vi.stubEnv("WHATSAPP_PAY_NUMBER", "+91 98765 43210");
    vi.stubEnv("WHATSAPP_PAY_UPI_ID", "");
    vi.stubEnv("WHATSAPP_PAY_PAYEE_NAME", "Channa Store");
    expect(getWhatsappPayConfig()).toEqual({
      number: "919876543210",
      upiId: null,
      payeeName: "Channa Store",
    });
  });

  it("ignores a malformed UPI ID and falls back to chat-only mode", () => {
    vi.stubEnv("WHATSAPP_PAY_NUMBER", "9876543210");
    vi.stubEnv("WHATSAPP_PAY_UPI_ID", "not-a-upi-id");
    expect(getWhatsappPayConfig()).toEqual({
      number: "919876543210",
      upiId: null,
      payeeName: "CHANNA PELLET",
    });
  });

  it("includes a valid UPI ID when configured", () => {
    vi.stubEnv("WHATSAPP_PAY_NUMBER", "+91 98765 43210");
    vi.stubEnv("WHATSAPP_PAY_UPI_ID", "channapellet@ybl");
    vi.stubEnv("WHATSAPP_PAY_PAYEE_NAME", "Channa Store");
    expect(getWhatsappPayConfig()).toEqual({
      number: "919876543210",
      upiId: "channapellet@ybl",
      payeeName: "Channa Store",
    });
  });

  it("defaults the payee name when it is not configured", () => {
    vi.stubEnv("WHATSAPP_PAY_NUMBER", "9876543210");
    vi.stubEnv("WHATSAPP_PAY_UPI_ID", "channapellet@ybl");
    vi.stubEnv("WHATSAPP_PAY_PAYEE_NAME", "");
    expect(getWhatsappPayConfig()?.payeeName).toBe("CHANNA PELLET");
  });

  it("builds a UPI deep link with the exact amount and order note", () => {
    const url = buildUpiPaymentUrl({
      upiId: "channapellet@ybl",
      payeeName: "Channa Pellet",
      amount: 598,
      orderNumber: "CP-ABC123-4567",
    });
    expect(url).toBe(
      "upi://pay?pa=channapellet%40ybl&pn=Channa%20Pellet&am=598.00&cu=INR&tn=Order%20CP-ABC123-4567"
    );
  });

  it("builds WhatsApp links with order and payment details in the message", () => {
    const orderMessage = buildOrderWhatsappMessage({
      orderNumber: "CP-ABC123-4567",
      customerName: "Rahul Sharma",
      items: [{ name: "Channa Pellet", quantity: 2 }],
      total: 598,
      upiId: "channapellet@ybl",
      paymentLink: "https://example.com/checkout/success/ord-1?token=abc",
    });
    const orderUrl = buildWhatsappUrl("+91 98765 43210", orderMessage);
    expect(orderUrl.startsWith("https://wa.me/919876543210?text=")).toBe(true);
    const decodedOrder = decodeURIComponent(orderUrl.split("?text=")[1]);
    expect(decodedOrder).toContain("CP-ABC123-4567");
    expect(decodedOrder).toContain("Channa Pellet x 2");
    expect(decodedOrder).toContain("₹598");
    expect(decodedOrder).toContain("channapellet@ybl");
    expect(decodedOrder).toContain("https://example.com/checkout/success/ord-1?token=abc");

    const paidMessage = buildPaymentSentWhatsappMessage({
      orderNumber: "CP-ABC123-4567",
      customerName: "Rahul Sharma",
      total: 598,
    });
    const paidUrl = buildWhatsappUrl("919876543210", paidMessage);
    const decodedPaid = decodeURIComponent(paidUrl.split("?text=")[1]);
    expect(decodedPaid).toContain("I have paid ₹598 for order CP-ABC123-4567 via UPI");
    expect(decodedPaid).toContain("payment screenshot");
  });

  it("asks for the UPI ID in chat when no UPI ID is configured", () => {
    const message = buildOrderWhatsappMessage({
      orderNumber: "CP-ABC123-4567",
      customerName: "Rahul Sharma",
      items: [{ name: "Channa Pellet", quantity: 1 }],
      total: 359,
      upiId: null,
    });
    expect(message).toContain("CP-ABC123-4567");
    expect(message).toContain("₹359");
    expect(message).toContain("Please share the UPI ID / QR code");
    expect(message).not.toContain("null");
    expect(message).not.toContain("via UPI to");
  });
});

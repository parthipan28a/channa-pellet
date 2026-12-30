import crypto from "node:crypto";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  RazorpayError,
  createRazorpayOrder,
  fetchRazorpayPayment,
  getRazorpayConfig,
  isRazorpayConfigured,
  refundRazorpayPayment,
  verifyPaymentSignature,
  verifyWebhookSignature,
  type RazorpayConfig,
} from "@/lib/razorpay";

const config: RazorpayConfig = {
  keyId: "rzp_test_key",
  keySecret: "test_secret",
  webhookSecret: "whsec_test",
};

function hmac(secret: string, data: string): string {
  return crypto.createHmac("sha256", secret).update(data).digest("hex");
}

describe("Razorpay config", () => {
  const originalEnv = { ...process.env };

  afterEach(() => {
    process.env = { ...originalEnv };
  });

  it("returns null when keys are missing", () => {
    delete process.env.RAZORPAY_KEY_ID;
    delete process.env.RAZORPAY_KEY_SECRET;
    expect(getRazorpayConfig()).toBeNull();
    expect(isRazorpayConfigured()).toBe(false);
  });

  it("returns config when both keys are set", () => {
    process.env.RAZORPAY_KEY_ID = " rzp_test_123 ";
    process.env.RAZORPAY_KEY_SECRET = " secret ";
    process.env.RAZORPAY_WEBHOOK_SECRET = "whsec";
    expect(getRazorpayConfig()).toEqual({
      keyId: "rzp_test_123",
      keySecret: "secret",
      webhookSecret: "whsec",
    });
    expect(isRazorpayConfigured()).toBe(true);
  });
});

describe("verifyPaymentSignature", () => {
  const orderId = "order_ABC123";
  const paymentId = "pay_XYZ789";
  const signature = hmac(config.keySecret, `${orderId}|${paymentId}`);

  it("accepts a valid checkout signature", () => {
    expect(verifyPaymentSignature(config, { orderId, paymentId, signature })).toBe(true);
  });

  it("rejects tampered or missing values", () => {
    expect(verifyPaymentSignature(config, { orderId, paymentId, signature: "deadbeef" })).toBe(false);
    expect(
      verifyPaymentSignature(config, { orderId: "order_OTHER", paymentId, signature })
    ).toBe(false);
    expect(verifyPaymentSignature(config, { orderId, paymentId, signature: "" })).toBe(false);
  });

  it("rejects signatures produced with a different secret", () => {
    const forged = hmac("other_secret", `${orderId}|${paymentId}`);
    expect(verifyPaymentSignature(config, { orderId, paymentId, signature: forged })).toBe(false);
  });
});

describe("verifyWebhookSignature", () => {
  const rawBody = JSON.stringify({ event: "payment.captured", payload: { payment: { id: "pay_1" } } });
  const signature = hmac("whsec_test", rawBody);

  it("accepts a valid webhook signature over the raw body", () => {
    expect(verifyWebhookSignature("whsec_test", rawBody, signature)).toBe(true);
  });

  it("rejects modified body, wrong secret and empty inputs", () => {
    expect(verifyWebhookSignature("whsec_test", rawBody + " ", signature)).toBe(false);
    expect(verifyWebhookSignature("wrong", rawBody, signature)).toBe(false);
    expect(verifyWebhookSignature("", rawBody, signature)).toBe(false);
    expect(verifyWebhookSignature("whsec_test", rawBody, "")).toBe(false);
  });
});

describe("Razorpay REST client", () => {
  let fetchMock: ReturnType<typeof vi.fn>;

  beforeEach(() => {
    fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("creates an order with Basic auth and paise amount", async () => {
    fetchMock.mockResolvedValue(
      new Response(
        JSON.stringify({ id: "order_123", entity: "order", amount: 35900, currency: "INR", status: "created" }),
        { status: 200 }
      )
    );

    const order = await createRazorpayOrder(config, {
      amountPaise: 35900,
      receipt: "rcpt_1",
      notes: { orderNumber: "CP-1" },
    });

    expect(order.id).toBe("order_123");
    expect(fetchMock).toHaveBeenCalledTimes(1);
    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toBe("https://api.razorpay.com/v1/orders");
    expect(init.method).toBe("POST");
    expect(init.headers.Authorization).toBe(
      `Basic ${Buffer.from("rzp_test_key:test_secret").toString("base64")}`
    );
    expect(JSON.parse(init.body)).toEqual({
      amount: 35900,
      currency: "INR",
      receipt: "rcpt_1",
      notes: { orderNumber: "CP-1" },
    });
  });

  it("fetches a payment by id", async () => {
    fetchMock.mockResolvedValue(
      new Response(JSON.stringify({ id: "pay_1", status: "captured", amount: 35900 }), {
        status: 200,
      })
    );
    const payment = await fetchRazorpayPayment(config, "pay_1");
    expect(payment.status).toBe("captured");
    expect(fetchMock.mock.calls[0][0]).toBe("https://api.razorpay.com/v1/payments/pay_1");
    expect(fetchMock.mock.calls[0][1].method).toBe("GET");
  });

  it("refunds a payment", async () => {
    fetchMock.mockResolvedValue(
      new Response(JSON.stringify({ id: "rfnd_1", status: "processed", payment_id: "pay_1" }), {
        status: 200,
      })
    );
    const refund = await refundRazorpayPayment(config, { paymentId: "pay_1", amountPaise: 35900 });
    expect(refund.id).toBe("rfnd_1");
    expect(fetchMock.mock.calls[0][0]).toBe("https://api.razorpay.com/v1/payments/pay_1/refund");
    expect(JSON.parse(fetchMock.mock.calls[0][1].body).amount).toBe(35900);
  });

  it("maps gateway errors to RazorpayError with description", async () => {
    fetchMock.mockResolvedValue(
      new Response(
        JSON.stringify({ error: { code: "BAD_REQUEST_ERROR", description: "Amount exceeds limit" } }),
        { status: 400 }
      )
    );
    await expect(
      createRazorpayOrder(config, { amountPaise: 100, receipt: "r" })
    ).rejects.toMatchObject({
      name: "RazorpayError",
      status: 400,
      code: "BAD_REQUEST_ERROR",
      message: "Amount exceeds limit",
    });
  });

  it("wraps network failures as 502 RazorpayError", async () => {
    fetchMock.mockRejectedValue(new Error("socket hang up"));
    await expect(
      createRazorpayOrder(config, { amountPaise: 100, receipt: "r" })
    ).rejects.toBeInstanceOf(RazorpayError);
  });
});

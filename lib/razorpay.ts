import crypto from "node:crypto";

/**
 * Minimal, dependency-free Razorpay REST client + signature helpers.
 * All functions require the secret key and must only be imported from server code.
 */

const DEFAULT_RAZORPAY_API_BASE = "https://api.razorpay.com/v1";
const RAZORPAY_TIMEOUT_MS = 10_000;

/**
 * Optional override for the Razorpay REST base URL. Useful for local
 * integration tests against a mock gateway; leave unset in production.
 */
function getRazorpayApiBase(): string {
  const override = process.env.RAZORPAY_API_BASE_URL?.trim();
  return (override || DEFAULT_RAZORPAY_API_BASE).replace(/\/+$/, "");
}

export interface RazorpayConfig {
  keyId: string;
  keySecret: string;
  webhookSecret?: string;
}

export class RazorpayError extends Error {
  readonly status: number;
  readonly code?: string;

  constructor(message: string, status = 502, code?: string) {
    super(message);
    this.name = "RazorpayError";
    this.status = status;
    this.code = code;
  }
}

export function getRazorpayConfig(): RazorpayConfig | null {
  const keyId = process.env.RAZORPAY_KEY_ID?.trim();
  const keySecret = process.env.RAZORPAY_KEY_SECRET?.trim();
  if (!keyId || !keySecret) return null;
  return {
    keyId,
    keySecret,
    webhookSecret: process.env.RAZORPAY_WEBHOOK_SECRET?.trim() || undefined,
  };
}

export function isRazorpayConfigured(): boolean {
  return getRazorpayConfig() !== null;
}

function authorizationHeader(config: RazorpayConfig): string {
  return `Basic ${Buffer.from(`${config.keyId}:${config.keySecret}`).toString("base64")}`;
}

async function razorpayRequest<T>(
  config: RazorpayConfig,
  path: string,
  init: { method: "GET" | "POST"; body?: Record<string, unknown> }
): Promise<T> {
  let response: Response;
  try {
    response = await fetch(`${getRazorpayApiBase()}${path}`, {
      method: init.method,
      headers: {
        Authorization: authorizationHeader(config),
        "Content-Type": "application/json",
      },
      body: init.body ? JSON.stringify(init.body) : undefined,
      cache: "no-store",
      signal: AbortSignal.timeout(RAZORPAY_TIMEOUT_MS),
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Network error";
    throw new RazorpayError(`Unable to reach Razorpay: ${message}`, 502);
  }

  const text = await response.text().catch(() => "");
  let data: any = null;
  try {
    data = text ? JSON.parse(text) : null;
  } catch {
    data = null;
  }

  if (!response.ok) {
    const description =
      data?.error?.description ||
      data?.error?.reason ||
      data?.error?.message ||
      `Razorpay request failed with status ${response.status}`;
    throw new RazorpayError(description, response.status, data?.error?.code);
  }

  return data as T;
}

export interface RazorpayOrder {
  id: string;
  entity: "order";
  amount: number;
  amount_paid: number;
  amount_due: number;
  currency: string;
  receipt?: string;
  status: string;
}

export interface RazorpayPayment {
  id: string;
  entity: "payment";
  amount: number;
  currency: string;
  status: string;
  order_id: string;
  method?: string;
  captured?: boolean;
  error_description?: string;
}

export interface RazorpayRefund {
  id: string;
  entity: "refund";
  amount: number;
  currency: string;
  payment_id: string;
  status: string;
}

export async function createRazorpayOrder(
  config: RazorpayConfig,
  input: { amountPaise: number; receipt: string; notes?: Record<string, string> }
): Promise<RazorpayOrder> {
  return razorpayRequest<RazorpayOrder>(config, "/orders", {
    method: "POST",
    body: {
      amount: input.amountPaise,
      currency: "INR",
      receipt: input.receipt,
      notes: input.notes || {},
    },
  });
}

export async function fetchRazorpayPayment(
  config: RazorpayConfig,
  paymentId: string
): Promise<RazorpayPayment> {
  return razorpayRequest<RazorpayPayment>(
    config,
    `/payments/${encodeURIComponent(paymentId)}`,
    { method: "GET" }
  );
}

export async function refundRazorpayPayment(
  config: RazorpayConfig,
  input: { paymentId: string; amountPaise?: number; notes?: Record<string, string> }
): Promise<RazorpayRefund> {
  return razorpayRequest<RazorpayRefund>(
    config,
    `/payments/${encodeURIComponent(input.paymentId)}/refund`,
    {
      method: "POST",
      body: {
        ...(input.amountPaise ? { amount: input.amountPaise } : {}),
        speed: "normal",
        notes: input.notes || {},
      },
    }
  );
}

function timingSafeEqualString(a: string, b: string): boolean {
  if (typeof a !== "string" || typeof b !== "string") return false;
  const bufferA = Buffer.from(a, "utf8");
  const bufferB = Buffer.from(b, "utf8");
  if (bufferA.length !== bufferB.length) return false;
  try {
    return crypto.timingSafeEqual(bufferA, bufferB);
  } catch {
    return false;
  }
}

/**
 * Verify the checkout callback signature:
 * HMAC-SHA256(`${razorpay_order_id}|${razorpay_payment_id}`, key_secret) === razorpay_signature
 */
export function verifyPaymentSignature(
  config: RazorpayConfig,
  input: { orderId: string; paymentId: string; signature: string }
): boolean {
  if (!input.orderId || !input.paymentId || !input.signature) return false;
  const expected = crypto
    .createHmac("sha256", config.keySecret)
    .update(`${input.orderId}|${input.paymentId}`)
    .digest("hex");
  return timingSafeEqualString(expected, input.signature);
}

/**
 * Verify a Razorpay webhook: HMAC-SHA256(rawRequestBody, webhook_secret) === x-razorpay-signature
 */
export function verifyWebhookSignature(
  webhookSecret: string,
  rawBody: string,
  signature: string
): boolean {
  if (!webhookSecret || !rawBody || !signature) return false;
  const expected = crypto.createHmac("sha256", webhookSecret).update(rawBody).digest("hex");
  return timingSafeEqualString(expected, signature);
}

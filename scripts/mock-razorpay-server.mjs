/**
 * Tiny local mock of the Razorpay REST API used to exercise the full online
 * payment flow (order creation → verification → webhook → refund) without real
 * credentials. It is ONLY for local testing; never deploy or point production
 * at it.
 *
 * Run:  node scripts/mock-razorpay-server.mjs
 * Then start the app with:
 *   RAZORPAY_KEY_ID=rzp_test_local
 *   RAZORPAY_KEY_SECRET=test_secret_local
 *   RAZORPAY_WEBHOOK_SECRET=whsec_local
 *   RAZORPAY_API_BASE_URL=http://127.0.0.1:4010/v1
 */
import http from "node:http";

const PORT = Number(process.env.MOCK_RAZORPAY_PORT || 4010);

let orderSeq = 0;
let refundSeq = 0;
/** @type {Map<string, any>} */
const orders = new Map();
/** @type {Map<string, any>} */
const payments = new Map();
/** @type {any[]} */
const refunds = [];

function send(res, status, body) {
  const payload = JSON.stringify(body);
  res.writeHead(status, {
    "Content-Type": "application/json",
    "Content-Length": Buffer.byteLength(payload),
  });
  res.end(payload);
}

function readJson(req) {
  return new Promise((resolve, reject) => {
    let raw = "";
    req.on("data", (chunk) => {
      raw += chunk;
      if (raw.length > 1_000_000) reject(new Error("Payload too large"));
    });
    req.on("end", () => {
      try {
        resolve(raw ? JSON.parse(raw) : {});
      } catch {
        reject(new Error("Invalid JSON"));
      }
    });
    req.on("error", reject);
  });
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url || "/", `http://127.0.0.1:${PORT}`);
  const path = url.pathname;
  const method = req.method || "GET";

  try {
    if (method === "POST" && path === "/__mock/reset") {
      orders.clear();
      payments.clear();
      refunds.length = 0;
      orderSeq = 0;
      refundSeq = 0;
      return send(res, 200, { ok: true });
    }

    if (method === "GET" && path === "/__mock/state") {
      return send(res, 200, {
        orders: Object.fromEntries(orders),
        payments: Object.fromEntries(payments),
        refunds,
      });
    }

    // Test helper: register a payment for a created order so GET /payments/:id works.
    if (method === "POST" && path === "/__mock/payments") {
      const body = await readJson(req);
      const payment = {
        id: body.id || `pay_mock_${Date.now()}`,
        entity: "payment",
        amount: Number(body.amount),
        currency: "INR",
        status: body.status || "captured",
        order_id: body.order_id,
        method: "upi",
        captured: (body.status || "captured") === "captured",
      };
      payments.set(payment.id, payment);
      return send(res, 200, payment);
    }

    if (method === "POST" && path === "/v1/orders") {
      const body = await readJson(req);
      orderSeq += 1;
      const order = {
        id: `order_mock_${String(orderSeq).padStart(4, "0")}`,
        entity: "order",
        amount: Number(body.amount),
        amount_paid: 0,
        amount_due: Number(body.amount),
        currency: body.currency || "INR",
        receipt: body.receipt,
        notes: body.notes || {},
        status: "created",
      };
      orders.set(order.id, order);
      return send(res, 200, order);
    }

    const paymentMatch = path.match(/^\/v1\/payments\/([^/]+)$/);
    if (method === "GET" && paymentMatch) {
      const payment = payments.get(decodeURIComponent(paymentMatch[1]));
      if (!payment) {
        return send(res, 404, {
          error: { code: "BAD_REQUEST_ERROR", description: "Payment not found" },
        });
      }
      return send(res, 200, payment);
    }

    const refundMatch = path.match(/^\/v1\/payments\/([^/]+)\/refund$/);
    if (method === "POST" && refundMatch) {
      const paymentId = decodeURIComponent(refundMatch[1]);
      const body = await readJson(req);
      const payment = payments.get(paymentId);
      if (!payment) {
        return send(res, 404, {
          error: { code: "BAD_REQUEST_ERROR", description: "Payment not found" },
        });
      }
      refundSeq += 1;
      const refund = {
        id: `rfnd_mock_${String(refundSeq).padStart(4, "0")}`,
        entity: "refund",
        amount: Number(body.amount) || payment.amount,
        currency: "INR",
        payment_id: paymentId,
        status: "processed",
      };
      refunds.push(refund);
      return send(res, 200, refund);
    }

    return send(res, 404, {
      error: { code: "NOT_FOUND", description: `Mock Razorpay: no route for ${method} ${path}` },
    });
  } catch (err) {
    return send(res, 500, {
      error: { code: "INTERNAL_ERROR", description: err instanceof Error ? err.message : "error" },
    });
  }
});

server.listen(PORT, "127.0.0.1", () => {
  console.log(`Mock Razorpay server listening on http://127.0.0.1:${PORT}`);
});

/**
 * End-to-end HTTP smoke test for the Channa Pellet store.
 *
 * Requires a running app (npm run dev / npm run start) and, for the online
 * payment portion, the local mock Razorpay server started with
 * `node scripts/mock-razorpay-server.mjs` and the app configured with:
 *
 *   RAZORPAY_KEY_ID=rzp_test_local
 *   RAZORPAY_KEY_SECRET=test_secret_local
 *   RAZORPAY_WEBHOOK_SECRET=whsec_local
 *   RAZORPAY_API_BASE_URL=http://127.0.0.1:4010/v1
 *
 * Run: node scripts/smoke-test.mjs
 *
 * Optional env:
 *   BASE_URL (default http://localhost:3000)
 *   MOCK_URL (default http://127.0.0.1:4010)
 *   SMOKE_ADMIN_EMAIL / SMOKE_ADMIN_PASSWORD (defaults match .env.example dev admin)
 *   SMOKE_SKIP_ONLINE=1 to skip the online payment section
 *   WHATSAPP_PAY_NUMBER on the app enables the optional WhatsApp Pay (UPI)
 *   section (WHATSAPP_PAY_UPI_ID is optional; without it the payment page runs
 *   in WhatsApp chat mode). It is skipped when the app reports it disabled.
 *
 * Note: the test uses the dev in-memory store and expects the seeded product
 * to have stock; restart the dev server to reset state between runs.
 */
import assert from "node:assert/strict";
import crypto from "node:crypto";

const BASE = (process.env.BASE_URL || "http://localhost:3000").replace(/\/$/, "");
const MOCK = (process.env.MOCK_URL || "http://127.0.0.1:4010").replace(/\/$/, "");
const RAZORPAY_KEY_ID = process.env.RAZORPAY_KEY_ID || "rzp_test_local";
const RAZORPAY_KEY_SECRET = process.env.RAZORPAY_KEY_SECRET || "test_secret_local";
const RAZORPAY_WEBHOOK_SECRET = process.env.RAZORPAY_WEBHOOK_SECRET || "whsec_local";
const ADMIN_EMAIL = process.env.SMOKE_ADMIN_EMAIL || process.env.ADMIN_EMAIL || "admin@channapellet.com";
const ADMIN_PASSWORD = process.env.SMOKE_ADMIN_PASSWORD || process.env.ADMIN_PASSWORD || "Admin@Channa2026!";
const SKIP_ONLINE = process.env.SMOKE_SKIP_ONLINE === "1";

const tag = `${Date.now()}-${Math.floor(Math.random() * 1e6)}`;
let passed = 0;

function step(name) {
  console.log(`\n• ${name}`);
}
function ok(condition, message) {
  assert.ok(condition, message);
  passed += 1;
  console.log(`  ✓ ${message}`);
}
function eq(actual, expected, message) {
  assert.deepEqual(actual, expected, `${message} (got ${JSON.stringify(actual)})`);
  passed += 1;
  console.log(`  ✓ ${message}`);
}
function hmac(secret, data) {
  return crypto.createHmac("sha256", secret).update(data).digest("hex");
}

async function request(method, path, { body, cookie, headers = {} } = {}) {
  const finalHeaders = { ...headers };
  if (cookie) finalHeaders.Cookie = cookie;
  let payload;
  if (body !== undefined) {
    finalHeaders["Content-Type"] = finalHeaders["Content-Type"] || "application/json";
    payload = typeof body === "string" ? body : JSON.stringify(body);
  }
  const res = await fetch(`${BASE}${path}`, { method, headers: finalHeaders, body: payload });
  const setCookies = typeof res.headers.getSetCookie === "function" ? res.headers.getSetCookie() : [];
  const authCookie = setCookies.map((c) => c.split(";")[0]).find((c) => c.startsWith("auth_token="));
  const text = await res.text();
  let json = null;
  try {
    json = text ? JSON.parse(text) : null;
  } catch {
    json = null;
  }
  return { status: res.status, body: json, text, cookie: authCookie, headers: res.headers };
}

async function mockRequest(method, path, body) {
  const res = await fetch(`${MOCK}${path}`, {
    method,
    headers: body ? { "Content-Type": "application/json" } : undefined,
    body: body ? JSON.stringify(body) : undefined,
  });
  return { status: res.status, body: await res.json().catch(() => null) };
}

const customer = (email) => ({
  name: "Smoke Tester",
  email,
  phone: "+91 98765 43210",
  address: "12, Anna Nagar Main Road",
  city: "Chennai",
  state: "Tamil Nadu",
  pincode: "600040",
  notes: "Automated smoke test",
});

async function main() {
  console.log(`Smoke testing ${BASE} (mock Razorpay: ${MOCK})`);

  /* ------------------------------------------------------------------ */
  step("Health, catalog and storefront routes");
  const health = await request("GET", "/api/health");
  eq(health.status, 200, "health returns 200");
  ok(health.body?.ok === true, "health reports ok");
  ok(health.body?.paymentsConfigured === true, "Razorpay mock config detected");
  ok(
    health.headers.get("x-content-type-options") === "nosniff",
    "security headers present"
  );

  const productsRes = await request("GET", "/api/products");
  eq(productsRes.status, 200, "public products list returns 200");
  const seedProduct = productsRes.body.products.find((p) => p.slug === "channa-pellet");
  ok(Boolean(seedProduct), "seeded channa-pellet product is listed");
  const initialStock = Number(seedProduct.stock);
  eq(Number(seedProduct.price), 299, "seed price is ₹299");
  eq(String(seedProduct.weight), "250g", "seed weight is 250g");
  eq(seedProduct.reviewCount, 0, "no fake seeded reviews");
  eq(seedProduct.rating, 0, "no fake seeded rating");

  const missingProductPage = await request("GET", "/product/does-not-exist-xyz");
  eq(missingProductPage.status, 404, "unknown product page returns real 404");
  ok(missingProductPage.text.includes("This page swam away"), "custom 404 page renders");
  eq((await request("GET", "/some-random-missing-page")).status, 404, "unknown route returns 404");
  const existingProductPage = await request("GET", "/product/channa-pellet");
  eq(existingProductPage.status, 200, "existing product page returns 200");
  ok(existingProductPage.text.includes("Channa Pellet"), "product page renders the real product");

  const config = await request("GET", "/api/payments/config");
  eq(config.status, 200, "payments config returns 200");
  eq(config.body.provider, "razorpay", "payment provider is razorpay");
  ok(config.body.enabled === true && config.body.keyId === RAZORPAY_KEY_ID, "online payments enabled with key id");

  /* ------------------------------------------------------------------ */
  step("Guest access control");
  eq((await request("GET", "/api/orders")).status, 401, "guest cannot list orders");
  eq((await request("GET", "/api/admin/stats")).status, 401, "guest cannot read admin stats");
  eq((await request("GET", "/api/notifications")).status, 401, "guest cannot read notifications");
  eq((await request("GET", "/api/admin/reviews")).status, 401, "guest cannot read admin reviews");
  eq(
    (await request("POST", "/api/reviews", { body: { rating: 5, comment: "Guest review attempt should fail." } })).status,
    401,
    "guest cannot post reviews"
  );

  /* ------------------------------------------------------------------ */
  step("User registration, session and authorization");
  const userEmail = `smoke.user.${tag}@example.com`;
  const register = await request("POST", "/api/auth/register", {
    body: { name: "Smoke User", email: userEmail, password: "SmokePass123!" },
  });
  eq(register.status, 201, "user registration returns 201");
  ok(Boolean(register.cookie), "registration sets auth cookie");
  const userCookie = register.cookie;

  const me = await request("GET", "/api/auth/me", { cookie: userCookie });
  eq(me.status, 200, "auth/me returns 200");
  eq(me.body.user.email, userEmail, "auth/me returns the registered user");
  eq(me.body.user.role, "user", "new account has user role");

  eq(
    (await request("POST", "/api/auth/register", {
      body: { name: "Smoke User", email: userEmail, password: "SmokePass123!" },
    })).status,
    409,
    "duplicate email registration is rejected"
  );

  const otherEmail = `smoke.other.${tag}@example.com`;
  const otherRegister = await request("POST", "/api/auth/register", {
    body: { name: "Other User", email: otherEmail, password: "SmokePass123!" },
  });
  eq(otherRegister.status, 201, "second user registration returns 201");
  const otherCookie = otherRegister.cookie;

  eq(
    (await request("GET", "/api/admin/stats", { cookie: userCookie })).status,
    403,
    "normal user cannot read admin stats"
  );
  eq(
    (await request("POST", "/api/products", {
      cookie: userCookie,
      body: {
        name: "Unauthorized Product",
        slug: "unauthorized-product",
        description: "This should never be created by a normal user.",
        price: 100,
        image: "/images/channa-pellet-pouch.png",
      },
    })).status,
    403,
    "normal user cannot create products"
  );

  /* ------------------------------------------------------------------ */
  step("Order placement validation and server-side pricing (COD)");
  const guestEmail = `smoke.guest.${tag}@example.com`;
  const guestCodRes = await request("POST", "/api/orders", {
    body: { customer: customer(guestEmail), products: [{ productId: seedProduct._id, quantity: 1 }] },
  });
  eq(guestCodRes.status, 201, "guest COD checkout is allowed");
  eq(Number(guestCodRes.body.order.total), 359, "guest COD order is priced on the server");
  eq(guestCodRes.body.order.user, undefined, "guest order has no user link");
  let stockNow = Number((await request("GET", "/api/products")).body.products.find((p) => p.slug === "channa-pellet").stock);
  eq(stockNow, initialStock - 1, "guest COD order reserves 1 unit");

  eq(
    (await request("POST", "/api/orders", {
      cookie: userCookie,
      body: { customer: customer(userEmail), products: [{ productId: "missing-product", quantity: 1 }] },
    })).status,
    400,
    "unknown product is rejected"
  );
  eq(
    (await request("POST", "/api/orders", {
      cookie: userCookie,
      body: { customer: customer(userEmail), products: [{ productId: seedProduct._id, quantity: 51 }] },
    })).status,
    400,
    "quantity above 50 is rejected"
  );
  eq(
    (await request("POST", "/api/orders", {
      cookie: userCookie,
      body: { customer: { ...customer(userEmail), pincode: "600" }, products: [{ productId: seedProduct._id, quantity: 1 }] },
    })).status,
    400,
    "invalid pincode is rejected"
  );

  const codOrderRes = await request("POST", "/api/orders", {
    cookie: userCookie,
    body: {
      customer: customer(userEmail),
      // Client-supplied price/total fields must be ignored.
      products: [{ productId: seedProduct._id, quantity: 1, price: 1 }],
      total: 1,
      paymentMethod: "cod",
    },
  });
  eq(codOrderRes.status, 201, "COD order placement returns 201");
  const codOrder = codOrderRes.body.order;
  eq(Number(codOrder.subtotal), 299, "server subtotal uses catalog price");
  eq(Number(codOrder.shipping), 60, "shipping is ₹60 below ₹500");
  eq(Number(codOrder.total), 359, "server total is ₹359 (client price ignored)");
  eq(codOrder.orderStatus, "Confirmed", "COD order starts Confirmed");
  eq(codOrder.paymentStatus, "pending", "COD order is unpaid until delivery");
  eq(codOrder.customer.email, userEmail, "order is linked to the customer email");

  let stockAfter = Number((await request("GET", "/api/products")).body.products.find((p) => p.slug === "channa-pellet").stock);
  eq(stockAfter, initialStock - 2, "user COD order reserves another unit (2 held incl. guest order)");

  const userOrders = await request("GET", "/api/orders", { cookie: userCookie });
  eq(userOrders.status, 200, "user can list own orders");
  eq(userOrders.body.orders.length, 1, "user sees only their own order");
  eq(userOrders.body.orders[0]._id, codOrder._id, "listed order matches the placed order");
  eq((await request("GET", "/api/orders", { cookie: otherCookie })).body.orders.length, 0, "other user sees no orders");
  eq((await request("GET", `/api/orders/${codOrder._id}`, { cookie: otherCookie })).status, 403, "other user cannot read someone else's order");
  eq((await request("GET", `/api/orders/${codOrder._id}`, { cookie: userCookie })).status, 200, "owner can read their order");

  /* ------------------------------------------------------------------ */
  step("Admin login and COD order lifecycle");
  const adminLogin = await request("POST", "/api/auth/login", {
    body: { email: ADMIN_EMAIL, password: ADMIN_PASSWORD },
  });
  eq(adminLogin.status, 200, "admin login returns 200");
  eq(adminLogin.body.user.role, "admin", "admin role is returned");
  const adminCookie = adminLogin.cookie;
  ok(Boolean(adminCookie), "admin auth cookie set");

  eq(
    (await request("POST", "/api/auth/login", { body: { email: ADMIN_EMAIL, password: "wrong-password" } })).status,
    401,
    "wrong admin password is rejected"
  );

  const adminOrders = await request("GET", "/api/orders", { cookie: adminCookie });
  eq(adminOrders.status, 200, "admin lists all orders");
  ok(adminOrders.body.orders.some((o) => o._id === codOrder._id), "admin list contains the new order");
  ok(adminOrders.body.orders.some((o) => o._id === guestCodRes.body.order._id), "admin list contains the guest order");

  const guestCancel = await request("PUT", `/api/orders/${guestCodRes.body.order._id}`, {
    cookie: adminCookie,
    body: { status: "Cancelled" },
  });
  eq(guestCancel.status, 200, "admin can cancel the guest COD order");
  stockNow = Number((await request("GET", "/api/products")).body.products.find((p) => p.slug === "channa-pellet").stock);
  eq(stockNow, initialStock - 1, "cancelling the guest order restores its unit");

  eq(
    (await request("PUT", `/api/orders/${codOrder._id}`, { cookie: adminCookie, body: { status: "Shipped" } })).status,
    400,
    "invalid transition Confirmed → Shipped is rejected"
  );
  eq(
    (await request("PUT", `/api/orders/${codOrder._id}`, { cookie: adminCookie, body: { status: "Processing" } })).status,
    200,
    "Confirmed → Processing is allowed"
  );
  const shipped = await request("PUT", `/api/orders/${codOrder._id}`, {
    cookie: adminCookie,
    body: { status: "Shipped", trackingNumber: "AWB-SMOKE-001" },
  });
  eq(shipped.status, 200, "Processing → Shipped with tracking is allowed");
  eq(shipped.body.order.trackingNumber, "AWB-SMOKE-001", "tracking number is saved");
  const delivered = await request("PUT", `/api/orders/${codOrder._id}`, {
    cookie: adminCookie,
    body: { status: "Delivered" },
  });
  eq(delivered.status, 200, "Shipped → Delivered is allowed");
  eq(delivered.body.order.paymentStatus, "completed", "Delivered COD marks payment completed");
  ok(Boolean(delivered.body.order.paidAt), "paidAt timestamp is set on delivery");
  eq(
    (await request("PUT", `/api/orders/${codOrder._id}`, { cookie: adminCookie, body: { status: "Cancelled" } })).status,
    400,
    "Delivered is terminal (cannot cancel)"
  );

  const codCancelRes = await request("POST", "/api/orders", {
    cookie: userCookie,
    body: { customer: customer(userEmail), products: [{ productId: seedProduct._id, quantity: 2 }] },
  });
  eq(codCancelRes.status, 201, "second COD order (2 packs) returns 201");
  eq(Number(codCancelRes.body.order.subtotal), 598, "two packs subtotal ₹598");
  eq(Number(codCancelRes.body.order.shipping), 0, "free shipping at/above ₹500");
  eq(Number(codCancelRes.body.order.total), 598, "two-pack total ₹598");
  stockAfter = Number((await request("GET", "/api/products")).body.products.find((p) => p.slug === "channa-pellet").stock);
  eq(stockAfter, initialStock - 3, "second COD order reserves 2 more units (3 total held)");
  const codCancel = await request("PUT", `/api/orders/${codCancelRes.body.order._id}`, {
    cookie: adminCookie,
    body: { status: "Cancelled" },
  });
  eq(codCancel.status, 200, "active COD order can be cancelled");
  eq(codCancel.body.order.orderStatus, "Cancelled", "order status is Cancelled");
  stockAfter = Number((await request("GET", "/api/products")).body.products.find((p) => p.slug === "channa-pellet").stock);
  eq(stockAfter, initialStock - 1, "cancelling COD order restores its 2 units of stock");

  /* ------------------------------------------------------------------ */
  step("Reviews with moderation and verified purchase");
  const reviewText = "My Channa loves these pellets and the water stays clear.";
  const reviewRes = await request("POST", "/api/reviews", {
    cookie: userCookie,
    body: { product: "channa-pellet", rating: 5, comment: reviewText },
  });
  eq(reviewRes.status, 201, "signed-in user can submit a review");
  eq(reviewRes.body.review.isApproved, false, "new review starts unapproved");
  eq(reviewRes.body.review.verifiedPurchase, true, "review is verified because order was delivered");
  const reviewId = reviewRes.body.review._id;

  let publicReviews = await request("GET", "/api/reviews?product=channa-pellet");
  eq(publicReviews.body.reviews.length, 0, "unapproved review is hidden from the storefront");
  eq(publicReviews.body.summary.reviewCount, 0, "summary count excludes unapproved reviews");

  eq(
    (await request("PATCH", `/api/reviews/${reviewId}`, { cookie: userCookie, body: { isApproved: true } })).status,
    403,
    "normal user cannot approve reviews"
  );
  const adminReviews = await request("GET", "/api/admin/reviews", { cookie: adminCookie });
  eq(adminReviews.status, 200, "admin can list all reviews");
  ok(adminReviews.body.reviews.some((r) => r._id === reviewId), "admin review list includes pending review");
  eq(
    (await request("PATCH", `/api/reviews/${reviewId}`, { cookie: adminCookie, body: { isApproved: true } })).status,
    200,
    "admin can approve a review"
  );
  publicReviews = await request("GET", "/api/reviews?product=channa-pellet");
  eq(publicReviews.body.reviews.length, 1, "approved review is public");
  eq(publicReviews.body.reviews[0].verifiedPurchase, true, "verified purchase badge is preserved");
  eq(publicReviews.body.summary.rating, 5, "summary rating reflects approved review");
  eq(publicReviews.body.summary.reviewCount, 1, "summary count reflects approved review");
  const productAfterReview = (await request("GET", "/api/products")).body.products.find((p) => p.slug === "channa-pellet");
  eq(productAfterReview.rating, 5, "product rating computed from approved reviews");
  eq(productAfterReview.reviewCount, 1, "product review count computed from approved reviews");
  eq(
    (await request("POST", "/api/reviews", {
      cookie: userCookie,
      body: { product: "channa-pellet", rating: 4, comment: "Trying to submit a duplicate review for the same product." },
    })).status,
    409,
    "one review per user per product is enforced"
  );

  /* ------------------------------------------------------------------ */
  step("Newsletter, contact and admin product CRUD");
  const news = await request("POST", "/api/newsletter", { body: { email: `news.${tag}@example.com` } });
  eq(news.status, 200, "newsletter subscription succeeds");
  eq(news.body.success, true, "newsletter returns success");
  eq((await request("POST", "/api/newsletter", { body: { email: "not-an-email" } })).status, 400, "invalid newsletter email is rejected");
  const contact = await request("POST", "/api/contact", {
    body: { name: "Smoke User", email: userEmail, subject: "Question", message: "Does this food suit Channa bleheri juveniles?" },
  });
  eq(contact.status, 503, "contact returns 503 when email provider is not configured");
  ok(typeof contact.body?.error === "string" && contact.body.error.length > 0, "contact error explains the issue");

  const newProductPayload = {
    name: "Smoke Test Treats",
    slug: `smoke-treats-${tag}`,
    description: "Temporary product created by the automated smoke test.",
    price: 199,
    originalPrice: 249,
    image: "/images/channa-pellet-pouch.png",
    stock: 5,
    category: "Fish Food",
  };
  const createProduct = await request("POST", "/api/products", { cookie: adminCookie, body: newProductPayload });
  eq(createProduct.status, 201, "admin can create a product");
  const tempProduct = createProduct.body.product;
  eq(Number(tempProduct.price), 199, "created product price is saved");
  eq(String(tempProduct.weight), "250g", "created product gets default weight 250g");

  const hide = await request("PUT", `/api/products/${tempProduct._id}`, { cookie: adminCookie, body: { isActive: false } });
  eq(hide.status, 200, "admin can hide a product");
  eq(hide.body.product.isActive, false, "product is marked inactive");
  ok(!(await request("GET", "/api/products")).body.products.some((p) => p._id === tempProduct._id), "hidden product disappears from the public catalog");
  eq((await request("GET", `/api/products/${tempProduct._id}`)).status, 404, "hidden product detail is 404 for guests");
  ok(
    (await request("GET", "/api/products?all=1", { cookie: adminCookie })).body.products.some((p) => p._id === tempProduct._id),
    "admin ?all=1 listing includes hidden products"
  );
  eq((await request("DELETE", `/api/products/${tempProduct._id}`, { cookie: adminCookie })).status, 200, "admin can delete a product");

  /* ------------------------------------------------------------------ */
  step("Admin notifications and stats");
  const notifications = await request("GET", "/api/notifications", { cookie: adminCookie });
  eq(notifications.status, 200, "admin can list notifications");
  ok(notifications.body.notifications.length >= 1, "order placement created admin notifications");
  ok(notifications.body.unreadCount >= 1, "new notifications are unread");
  const notif = notifications.body.notifications[0];
  eq(notif.emailStatus, "skipped_unconfigured", "email status records unconfigured mail provider");
  const retry = await request("POST", `/api/notifications/${notif._id}/retry`, { cookie: adminCookie });
  eq(retry.status, 200, "notification email retry endpoint responds");
  eq(retry.body.emailStatus, "skipped_unconfigured", "retry reports email still unconfigured");
  eq((await request("PATCH", "/api/notifications", { cookie: adminCookie })).status, 200, "admin can mark all notifications read");
  eq((await request("GET", "/api/notifications", { cookie: adminCookie })).body.unreadCount, 0, "unread count becomes 0");
  const stats = await request("GET", "/api/admin/stats", { cookie: adminCookie });
  eq(stats.status, 200, "admin stats returns 200");
  eq(Number(stats.body.stats.totalSales), 359, "realised revenue counts only the delivered COD order");
  ok(stats.body.stats.totalOrders >= 2, "admin stats counts orders");
  ok(stats.body.stats.totalUsers >= 2, "admin stats counts users");

  /* ------------------------------------------------------------------ */
  if (SKIP_ONLINE) {
    console.log("\nSkipping online payment section (SMOKE_SKIP_ONLINE=1)");
  } else {
    step("Online payment: create order → verify signature → confirmed");
    const online1 = await request("POST", "/api/payments/razorpay/order", {
      cookie: userCookie,
      body: { customer: customer(userEmail), products: [{ productId: seedProduct._id, quantity: 1 }] },
    });
    eq(online1.status, 201, "online order creation returns 201");
    const o1 = online1.body;
    ok(o1.razorpay.orderId.startsWith("order_mock_"), "Razorpay order was created via mock gateway");
    eq(Number(o1.razorpay.amount), 35900, "Razorpay order amount is ₹359 in paise");
    eq(o1.razorpay.currency, "INR", "Razorpay currency is INR");
    ok(typeof o1.token === "string" && o1.token.length >= 32, "one-time cancel token is returned");

    const pendingOrder = await request("GET", `/api/orders/${o1.order._id}`, { cookie: userCookie });
    eq(pendingOrder.body.order.orderStatus, "Pending", "online order starts Pending");
    eq(pendingOrder.body.order.paymentStatus, "pending", "online order starts payment pending");

    const paymentId1 = `pay_mock_${tag}_1`;
    await mockRequest("POST", "/__mock/payments", { id: paymentId1, order_id: o1.razorpay.orderId, amount: 35900, status: "captured" });
    const badVerify = await request("POST", "/api/payments/razorpay/verify", {
      body: { razorpay_order_id: o1.razorpay.orderId, razorpay_payment_id: paymentId1, razorpay_signature: "0".repeat(64) },
    });
    eq(badVerify.status, 400, "verify rejects a forged signature");

    const goodSig = hmac(RAZORPAY_KEY_SECRET, `${o1.razorpay.orderId}|${paymentId1}`);
    const verify = await request("POST", "/api/payments/razorpay/verify", {
      body: { razorpay_order_id: o1.razorpay.orderId, razorpay_payment_id: paymentId1, razorpay_signature: goodSig },
    });
    eq(verify.status, 200, "valid signature verifies payment");
    eq(verify.body.paymentStatus, "completed", "payment is marked completed");
    eq(verify.body.orderStatus, "Confirmed", "order moves Pending → Confirmed");
    const replay = await request("POST", "/api/payments/razorpay/verify", {
      body: { razorpay_order_id: o1.razorpay.orderId, razorpay_payment_id: paymentId1, razorpay_signature: goodSig },
    });
    eq(replay.status, 200, "replaying verify is idempotent");
    eq(replay.body.paymentStatus, "completed", "replay keeps payment completed");
    const paidOrder = (await request("GET", `/api/orders/${o1.order._id}`, { cookie: userCookie })).body.order;
    eq(paidOrder.razorpayPaymentId, paymentId1, "payment id stored on order");
    ok(Boolean(paidOrder.paidAt), "paidAt stored on order");
    stockAfter = Number((await request("GET", "/api/products")).body.products.find((p) => p.slug === "channa-pellet").stock);
    eq(stockAfter, initialStock - 2, "paid online order keeps its 1 reserved unit (1 delivered COD + 1 online)");

    step("Online payment: customer dismiss cancels pending order and releases stock");
    const online2 = await request("POST", "/api/payments/razorpay/order", {
      cookie: userCookie,
      body: { customer: customer(userEmail), products: [{ productId: seedProduct._id, quantity: 2 }] },
    });
    eq(online2.status, 201, "second online order returns 201");
    const o2 = online2.body;
    eq(Number(o2.razorpay.amount), 59800, "second online order amount is ₹598 in paise");
    stockAfter = Number((await request("GET", "/api/products")).body.products.find((p) => p.slug === "channa-pellet").stock);
    eq(stockAfter, initialStock - 4, "second online order reserved 2 units");

    eq(
      (await request("POST", "/api/payments/razorpay/cancel", { body: { orderId: o2.order._id, token: "wrong-token-value-123456" } })).status,
      403,
      "cancel with wrong token is rejected"
    );
    const cancel = await request("POST", "/api/payments/razorpay/cancel", { body: { orderId: o2.order._id, token: o2.token } });
    eq(cancel.status, 200, "cancel with valid token succeeds");
    eq(cancel.body.cancelled, true, "order is cancelled");
    eq(cancel.body.orderStatus, "Cancelled", "order status becomes Cancelled");
    eq(cancel.body.paymentStatus, "failed", "unpaid online payment is marked failed");
    stockAfter = Number((await request("GET", "/api/products")).body.products.find((p) => p.slug === "channa-pellet").stock);
    eq(stockAfter, initialStock - 2, "cancelled online order released its 2 units");
    const cancelAgain = await request("POST", "/api/payments/razorpay/cancel", { body: { orderId: o2.order._id, token: o2.token } });
    eq(cancelAgain.status, 200, "second cancel is idempotent");
    eq(cancelAgain.body.cancelled, false, "second cancel does not double-release stock");

    // Edge case: gateway confirms a payment after the customer already cancelled.
    const paymentId2Late = `pay_mock_${tag}_2_late`;
    await mockRequest("POST", "/__mock/payments", { id: paymentId2Late, order_id: o2.razorpay.orderId, amount: 59800, status: "captured" });
    const lateSig = hmac(RAZORPAY_KEY_SECRET, `${o2.razorpay.orderId}|${paymentId2Late}`);
    const lateVerify = await request("POST", "/api/payments/razorpay/verify", {
      body: { razorpay_order_id: o2.razorpay.orderId, razorpay_payment_id: paymentId2Late, razorpay_signature: lateSig },
    });
    eq(lateVerify.status, 200, "late payment verification succeeds");
    eq(lateVerify.body.paymentStatus, "completed", "late payment is recorded as paid");
    eq(lateVerify.body.orderStatus, "Cancelled", "late payment does not reopen the cancelled order");
    const lateOrder = (await request("GET", `/api/orders/${o2.order._id}`, { cookie: adminCookie })).body.order;
    eq(lateOrder.refundStatus, "pending", "late payment flags a pending refund");
    stockAfter = Number((await request("GET", "/api/products")).body.products.find((p) => p.slug === "channa-pellet").stock);
    eq(stockAfter, initialStock - 2, "late payment does not release stock twice");
    const lateNotifs = await request("GET", "/api/notifications", { cookie: adminCookie });
    ok(
      lateNotifs.body.notifications.some((n) => n.title === `Refund needed: ${o2.order.orderNumber}`),
      "admin is alerted about the late payment refund"
    );
    const lateRefund = await request("PUT", `/api/orders/${o2.order._id}`, {
      cookie: adminCookie,
      body: { refundStatus: "completed" },
    });
    eq(lateRefund.status, 200, "admin can mark the late-payment refund completed");
    eq(lateRefund.body.order.refundStatus, "completed", "late-payment refund status is completed");

    step("Online payment: webhook confirmation + automatic Razorpay refund on admin cancel");
    const online3 = await request("POST", "/api/payments/razorpay/order", {
      cookie: userCookie,
      body: { customer: customer(userEmail), products: [{ productId: seedProduct._id, quantity: 1 }] },
    });
    eq(online3.status, 201, "third online order returns 201");
    const o3 = online3.body;
    const paymentId3 = `pay_mock_${tag}_3`;
    await mockRequest("POST", "/__mock/payments", { id: paymentId3, order_id: o3.razorpay.orderId, amount: 35900, status: "captured" });
    const webhookBody = JSON.stringify({
      event: "payment.captured",
      payload: { payment: { entity: { id: paymentId3, order_id: o3.razorpay.orderId, amount: 35900, status: "captured" } } },
    });
    const badWebhook = await request("POST", "/api/payments/razorpay/webhook", {
      body: webhookBody,
      headers: { "x-razorpay-signature": "0".repeat(64) },
    });
    eq(badWebhook.status, 400, "webhook rejects an invalid signature");
    const webhook = await request("POST", "/api/payments/razorpay/webhook", {
      body: webhookBody,
      headers: { "x-razorpay-signature": hmac(RAZORPAY_WEBHOOK_SECRET, webhookBody) },
    });
    eq(webhook.status, 200, "signed payment.captured webhook is accepted");
    const order3 = (await request("GET", `/api/orders/${o3.order._id}`, { cookie: userCookie })).body.order;
    eq(order3.paymentStatus, "completed", "webhook marks the order paid");
    eq(order3.orderStatus, "Confirmed", "webhook confirms the order");
    eq(order3.razorpayPaymentId, paymentId3, "webhook stores the payment id");

    stockAfter = Number((await request("GET", "/api/products")).body.products.find((p) => p.slug === "channa-pellet").stock);
    eq(stockAfter, initialStock - 3, "webhook-paid order keeps its reserved unit");
    const refundCancel = await request("PUT", `/api/orders/${o3.order._id}`, { cookie: adminCookie, body: { status: "Cancelled" } });
    eq(refundCancel.status, 200, "admin can cancel a paid online order");
    eq(refundCancel.body.order.orderStatus, "Cancelled", "paid order is cancelled");
    eq(refundCancel.body.order.refundStatus, "completed", "automatic Razorpay refund completes");
    ok(typeof refundCancel.body.order.refundId === "string" && refundCancel.body.order.refundId.startsWith("rfnd_mock_"), "refund id is stored");
    stockAfter = Number((await request("GET", "/api/products")).body.products.find((p) => p.slug === "channa-pellet").stock);
    eq(stockAfter, initialStock - 2, "cancelling the paid order restored its unit");
    const mockState = await mockRequest("GET", "/__mock/state");
    ok(mockState.body.refunds.some((r) => r.payment_id === paymentId3), "mock gateway recorded the refund");

    step("Online payment: refund failure falls back to pending + manual completion + payment.failed");
    const online4 = await request("POST", "/api/payments/razorpay/order", {
      cookie: userCookie,
      body: { customer: customer(userEmail), products: [{ productId: seedProduct._id, quantity: 1 }] },
    });
    eq(online4.status, 201, "fourth online order returns 201");
    const o4 = online4.body;
    const paymentId4 = `pay_mock_${tag}_4_unregistered`;
    const webhookBody4 = JSON.stringify({
      event: "order.paid",
      payload: { payment: { entity: { id: paymentId4, order_id: o4.razorpay.orderId, amount: 35900 } } },
    });
    const webhook4 = await request("POST", "/api/payments/razorpay/webhook", {
      body: webhookBody4,
      headers: { "x-razorpay-signature": hmac(RAZORPAY_WEBHOOK_SECRET, webhookBody4) },
    });
    eq(webhook4.status, 200, "signed order.paid webhook is accepted");
    const refundFallback = await request("PUT", `/api/orders/${o4.order._id}`, { cookie: adminCookie, body: { status: "Cancelled" } });
    eq(refundFallback.status, 200, "paid order with failing gateway refund can still be cancelled");
    eq(refundFallback.body.order.refundStatus, "pending", "failed automatic refund is flagged pending");
    stockAfter = Number((await request("GET", "/api/products")).body.products.find((p) => p.slug === "channa-pellet").stock);
    eq(stockAfter, initialStock - 2, "stock restored after cancelled paid order (refund pending)");
    const manualRefund = await request("PUT", `/api/orders/${o4.order._id}`, {
      cookie: adminCookie,
      body: { refundStatus: "completed" },
    });
    eq(manualRefund.status, 200, "admin can mark a pending refund completed");
    eq(manualRefund.body.order.refundStatus, "completed", "refund status updates to completed");
    ok(Boolean(manualRefund.body.order.refundedAt), "refundedAt timestamp is stored");

    const online5 = await request("POST", "/api/payments/razorpay/order", {
      cookie: userCookie,
      body: { customer: customer(userEmail), products: [{ productId: seedProduct._id, quantity: 1 }] },
    });
    eq(online5.status, 201, "fifth online order returns 201");
    const o5 = online5.body;
    const paymentId5 = `pay_mock_${tag}_5`;
    const failedBody = JSON.stringify({
      event: "payment.failed",
      payload: {
        payment: {
          entity: {
            id: paymentId5,
            order_id: o5.razorpay.orderId,
            amount: 35900,
            error_description: "Insufficient funds (smoke test)",
          },
        },
      },
    });
    const failedWebhook = await request("POST", "/api/payments/razorpay/webhook", {
      body: failedBody,
      headers: { "x-razorpay-signature": hmac(RAZORPAY_WEBHOOK_SECRET, failedBody) },
    });
    eq(failedWebhook.status, 200, "signed payment.failed webhook is accepted");
    const failedOrder = (await request("GET", `/api/orders/${o5.order._id}`, { cookie: userCookie })).body.order;
    eq(failedOrder.paymentStatus, "failed", "payment.failed webhook marks payment failed");
    eq(failedOrder.paymentError, "Insufficient funds (smoke test)", "failure reason is stored");
    eq(failedOrder.orderStatus, "Pending", "failed payment leaves the order pending for admin action");
    const failedCancel = await request("PUT", `/api/orders/${o5.order._id}`, { cookie: adminCookie, body: { status: "Cancelled" } });
    eq(failedCancel.status, 200, "admin can cancel an order with a failed payment");
    stockAfter = Number((await request("GET", "/api/products")).body.products.find((p) => p.slug === "channa-pellet").stock);
    eq(stockAfter, initialStock - 2, "final stock reflects only the delivered COD order and the kept paid online order");

    const finalStats = await request("GET", "/api/admin/stats", { cookie: adminCookie });
    eq(
      Number(finalStats.body.stats.totalSales),
      718,
      "revenue counts delivered COD + kept paid online order (₹359 + ₹359) and excludes cancelled/refunded orders"
    );
    eq(Number(finalStats.body.stats.pendingPaymentsCount), 0, "no stale pending payments remain");
  }

  /* ------------------------------------------------------------------ */
  if (!config.body.whatsapp?.enabled) {
    console.log("\nSkipping WhatsApp Pay section (not configured on the app)");
  } else {
    step("WhatsApp Pay (UPI): reserve → mark paid → confirm → refund flag");
    const waUpiId = config.body.whatsapp.upiId ? String(config.body.whatsapp.upiId) : null;
    const stockBeforeWa = Number((await request("GET", "/api/products")).body.products.find((p) => p.slug === "channa-pellet").stock);

    const wa1 = await request("POST", "/api/payments/whatsapp/order", {
      cookie: userCookie,
      body: { customer: customer(userEmail), products: [{ productId: seedProduct._id, quantity: 1 }] },
    });
    eq(wa1.status, 201, "WhatsApp Pay order creation returns 201");
    ok(typeof wa1.body.token === "string" && wa1.body.token.length >= 32, "WhatsApp Pay returns a one-time token");
    eq(wa1.body.order.total, 359, "WhatsApp Pay order total is ₹359 (server priced)");
    eq(
      wa1.body.payment.upiId ?? null,
      waUpiId,
      waUpiId ? "WhatsApp Pay returns the store UPI ID" : "WhatsApp Pay reports chat-only mode (no UPI ID configured)"
    );

    const waOrder1 = (await request("GET", `/api/orders/${wa1.body.order._id}`, { cookie: userCookie })).body.order;
    eq(waOrder1.paymentMethod, "whatsapp", "order stores paymentMethod whatsapp");
    eq(waOrder1.orderStatus, "Pending", "WhatsApp Pay order starts Pending");
    eq(waOrder1.paymentStatus, "pending", "WhatsApp Pay order starts payment pending");
    eq(waOrder1.checkoutTokenHash, undefined, "checkout token hash is never exposed");
    stockAfter = Number((await request("GET", "/api/products")).body.products.find((p) => p.slug === "channa-pellet").stock);
    eq(stockAfter, stockBeforeWa - 1, "WhatsApp Pay order reserves stock immediately");

    const waPayPage = await request("GET", `/checkout/success/${wa1.body.order._id}?token=${wa1.body.token}`);
    eq(waPayPage.status, 200, "payment page loads with the one-time token");
    ok(waPayPage.text.includes("wa.me/"), "payment page includes WhatsApp buttons");
    if (waUpiId) {
      ok(waPayPage.text.includes(waUpiId), "payment page shows the store UPI ID");
      ok(waPayPage.text.includes("upi://pay?"), "payment page includes a UPI deep link");
    } else {
      ok(waPayPage.text.includes("Send Order on WhatsApp"), "chat-mode payment page prompts the customer to send the order on WhatsApp");
      ok(waPayPage.text.includes("Complete payment on WhatsApp"), "chat-mode payment page explains payment happens on WhatsApp");
      ok(!waPayPage.text.includes("upi://pay?"), "chat-mode payment page omits the UPI deep link when no UPI ID is configured");
    }
    eq((await request("GET", `/checkout/success/${wa1.body.order._id}?token=wrong-token`)).status, 200, "wrong token does not expose the order");
    ok(
      !(await request("GET", `/checkout/success/${wa1.body.order._id}?token=wrong-token`)).text.includes(wa1.body.order.orderNumber),
      "wrong token page hides order details"
    );

    const waPaid = await request("PUT", `/api/orders/${wa1.body.order._id}`, {
      cookie: adminCookie,
      body: { paymentStatus: "completed", paymentReference: "UTR-SMOKE-123456" },
    });
    eq(waPaid.status, 200, "admin can mark a WhatsApp Pay order as paid");
    eq(waPaid.body.order.paymentStatus, "completed", "payment is marked completed");
    eq(waPaid.body.order.orderStatus, "Confirmed", "marking paid auto-confirms the Pending order");
    eq(waPaid.body.order.paymentReference, "UTR-SMOKE-123456", "UPI reference is stored");
    ok(Boolean(waPaid.body.order.paidAt), "paidAt timestamp is stored");
    stockAfter = Number((await request("GET", "/api/products")).body.products.find((p) => p.slug === "channa-pellet").stock);
    eq(stockAfter, stockBeforeWa - 1, "paid WhatsApp Pay order keeps its reserved stock");

    const waRefundCancel = await request("PUT", `/api/orders/${wa1.body.order._id}`, { cookie: adminCookie, body: { status: "Cancelled" } });
    eq(waRefundCancel.status, 200, "admin can cancel a paid WhatsApp Pay order");
    eq(waRefundCancel.body.order.refundStatus, "pending", "paid WhatsApp Pay cancellation flags a manual refund");
    stockAfter = Number((await request("GET", "/api/products")).body.products.find((p) => p.slug === "channa-pellet").stock);
    eq(stockAfter, stockBeforeWa, "cancelling the paid WhatsApp order restores its unit");
    const waRefundDone = await request("PUT", `/api/orders/${wa1.body.order._id}`, { cookie: adminCookie, body: { refundStatus: "completed" } });
    eq(waRefundDone.status, 200, "admin can mark the manual UPI refund completed");
    eq(waRefundDone.body.order.refundStatus, "completed", "manual refund status is completed");

    step("WhatsApp Pay (UPI): customer cancel releases stock; cancelled orders cannot be paid");
    const wa2 = await request("POST", "/api/payments/whatsapp/order", {
      cookie: userCookie,
      body: { customer: customer(userEmail), products: [{ productId: seedProduct._id, quantity: 2 }] },
    });
    eq(wa2.status, 201, "second WhatsApp Pay order returns 201");
    eq(Number(wa2.body.order.total), 598, "second WhatsApp Pay order total is ₹598");
    stockAfter = Number((await request("GET", "/api/products")).body.products.find((p) => p.slug === "channa-pellet").stock);
    eq(stockAfter, stockBeforeWa - 2, "second WhatsApp Pay order reserved 2 units");

    eq(
      (await request("POST", "/api/payments/whatsapp/cancel", { body: { orderId: wa2.body.order._id, token: "wrong-token-123456" } })).status,
      403,
      "WhatsApp Pay cancel rejects a wrong token"
    );
    const wa2Cancel = await request("POST", "/api/payments/whatsapp/cancel", { body: { orderId: wa2.body.order._id, token: wa2.body.token } });
    eq(wa2Cancel.status, 200, "customer can cancel an unpaid WhatsApp Pay order");
    eq(wa2Cancel.body.cancelled, true, "unpaid WhatsApp Pay order is cancelled");
    eq(wa2Cancel.body.paymentStatus, "failed", "unpaid cancelled order is marked failed");
    stockAfter = Number((await request("GET", "/api/products")).body.products.find((p) => p.slug === "channa-pellet").stock);
    eq(stockAfter, stockBeforeWa, "customer cancel restored the 2 reserved units");
    const wa2Again = await request("POST", "/api/payments/whatsapp/cancel", { body: { orderId: wa2.body.order._id, token: wa2.body.token } });
    eq(wa2Again.status, 200, "second WhatsApp Pay cancel is idempotent");
    eq(wa2Again.body.cancelled, false, "second cancel does not double-release stock");
    eq(
      (await request("PUT", `/api/orders/${wa2.body.order._id}`, { cookie: adminCookie, body: { paymentStatus: "completed" } })).status,
      400,
      "cancelled WhatsApp Pay order cannot be marked as paid"
    );

    const wa3 = await request("POST", "/api/payments/whatsapp/order", {
      cookie: userCookie,
      body: { customer: customer(userEmail), products: [{ productId: seedProduct._id, quantity: 1 }] },
    });
    eq(wa3.status, 201, "third WhatsApp Pay order returns 201");
    const wa3Cancel = await request("PUT", `/api/orders/${wa3.body.order._id}`, { cookie: adminCookie, body: { status: "Cancelled" } });
    eq(wa3Cancel.status, 200, "admin can cancel an unpaid WhatsApp Pay order");
    eq(wa3Cancel.body.order.paymentStatus, "failed", "store-cancelled unpaid WhatsApp Pay order is marked failed");
    stockAfter = Number((await request("GET", "/api/products")).body.products.find((p) => p.slug === "channa-pellet").stock);
    eq(stockAfter, stockBeforeWa, "store cancel restored the reserved unit");

    // Unauthenticated / forged attempts are rejected.
    eq(
      (await request("POST", "/api/payments/whatsapp/order", {
        body: { customer: customer(userEmail), products: [{ productId: seedProduct._id, quantity: 51 }] },
      })).status,
      400,
      "WhatsApp Pay order rejects excessive quantity"
    );
    eq(
      (await request("PUT", `/api/orders/${wa3.body.order._id}`, { body: { paymentStatus: "completed" } })).status,
      401,
      "marking a WhatsApp Pay order paid requires admin auth"
    );

    const waStats = await request("GET", "/api/admin/stats", { cookie: adminCookie });
    eq(Number(waStats.body.stats.pendingPaymentsCount), 0, "no stale pending payments remain after WhatsApp Pay checks");
    eq(Number(waStats.body.stats.totalSales), 718, "cancelled WhatsApp Pay orders do not count as revenue");
  }

  /* ------------------------------------------------------------------ */
  step("Final storefront checks");
  const finalProduct = (await request("GET", "/api/products")).body.products.find((p) => p.slug === "channa-pellet");
  eq(Number(finalProduct.stock), initialStock - 2, "final stock equals initial stock minus the delivered COD order and kept paid online order");
  eq(finalProduct.reviewCount, 1, "approved review remains visible at the end");
  for (const path of ["/", "/shop", "/cart", "/checkout", "/faq", "/about", "/benefits", "/contact", "/privacy", "/terms", "/shipping", "/login", "/register"]) {
    const page = await request("GET", path);
    assert.equal(page.status, 200, `page ${path} should return 200 (got ${page.status})`);
    passed += 1;
  }
  console.log("  ✓ all storefront pages return 200");

  console.log(`\nSmoke test PASSED — ${passed} checks.`);
}

main().catch((err) => {
  console.error("\nSmoke test FAILED:", err?.stack || err);
  process.exitCode = 1;
});

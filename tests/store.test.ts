import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  addReview,
  cancelPendingOnlineOrder,
  confirmOnlinePayment,
  createOrderNotification,
  createProduct,
  createUserAccount,
  deleteProductById,
  getAllProducts,
  getAllReviewsAdmin,
  getOrderByRazorpayOrderId,
  getOrderForSuccess,
  getProductBySlugOrId,
  getReviewsForProduct,
  getUserOrders,
  hasPurchasedProduct,
  markOnlinePaymentFailed,
  placeOrder,
  priceOrder,
  resetMemoryStoreForTests,
  setRazorpayOrderId,
  sha256Hex,
  subscribeNewsletter,
  updateOrderByAdmin,
  updateProductById,
  updateReviewApproval,
} from "@/lib/store";

const PRODUCT_ID = "prod-channa-pellet-250g";

const customer = {
  name: "Rahul Sharma",
  email: "rahul@example.com",
  phone: "+91 98765 43210",
  address: "12, Anna Nagar Main Road",
  city: "Chennai",
  state: "Tamil Nadu",
  pincode: "600040",
  notes: "",
};

async function productStock(): Promise<number> {
  const product = await getProductBySlugOrId(PRODUCT_ID);
  return Number(product?.stock);
}

async function createPricedOrder(
  quantity: number,
  paymentMethod: "cod" | "online" | "whatsapp",
  opts: { userId?: string; token?: string; email?: string } = {}
) {
  const priced = await priceOrder([{ productId: PRODUCT_ID, quantity }]);
  return placeOrder({
    customer: { ...customer, email: opts.email || customer.email },
    items: priced.items,
    subtotal: priced.subtotal,
    shipping: priced.shipping,
    total: priced.total,
    paymentMethod,
    orderStatus: paymentMethod === "cod" ? "Confirmed" : "Pending",
    userId: opts.userId,
    checkoutTokenHash: opts.token ? sha256Hex(opts.token) : undefined,
  });
}

beforeEach(() => {
  resetMemoryStoreForTests();
});

afterEach(() => {
  vi.unstubAllEnvs();
});

describe("catalog and stock", () => {
  it("hides inactive products from the public listing", async () => {
    expect((await getAllProducts()).length).toBe(1);
    await updateProductById(PRODUCT_ID, { isActive: false });
    expect(await getAllProducts()).toHaveLength(0);
    expect(await getAllProducts(true)).toHaveLength(1);
    expect(await getProductBySlugOrId(PRODUCT_ID)).toBeNull();
    expect(await getProductBySlugOrId(PRODUCT_ID, { includeInactive: true })).not.toBeNull();
  });

  it("creates products with the provided fields and deletes them", async () => {
    const created = await createProduct({
      name: "Channa Treats",
      slug: "channa-treats",
      description: "Freeze dried treats for Channa fish.",
      price: 199,
      image: "/images/channa-pellet-pouch.png",
      stock: 10,
    });
    expect(created.slug).toBe("channa-treats");
    expect((await getAllProducts()).length).toBe(2);
    await deleteProductById(String(created._id));
    expect((await getAllProducts()).length).toBe(1);
  });

  it("prices the order on the server from live product data", async () => {
    const priced = await priceOrder([{ productId: PRODUCT_ID, quantity: 2 }]);
    expect(priced.subtotal).toBe(598);
    expect(priced.shipping).toBe(0);
    expect(priced.total).toBe(598);
    expect(priced.items[0]).toMatchObject({
      productId: PRODUCT_ID,
      slug: "channa-pellet",
      quantity: 2,
      weight: "250g",
    });
  });

  it("aggregates duplicate lines and rejects unknown products or excess quantity", async () => {
    const priced = await priceOrder([
      { productId: PRODUCT_ID, quantity: 1 },
      { productId: "channa-pellet", quantity: 1 },
    ]);
    expect(priced.items).toHaveLength(1);
    expect(priced.items[0].quantity).toBe(2);

    await expect(priceOrder([{ productId: "missing", quantity: 1 }])).rejects.toMatchObject({
      status: 400,
    });
    await expect(priceOrder([{ productId: PRODUCT_ID, quantity: 51 }])).rejects.toMatchObject({
      status: 400,
    });
  });

  it("rejects orders that exceed available stock", async () => {
    await updateProductById(PRODUCT_ID, { stock: 2 });
    await expect(priceOrder([{ productId: PRODUCT_ID, quantity: 3 }])).rejects.toMatchObject({
      status: 409,
    });
  });

  it("rolls back reserved stock when a later item fails to reserve", async () => {
    const second = await createProduct({
      name: "Channa Treats",
      slug: "channa-treats",
      description: "Freeze dried treats for Channa fish.",
      price: 199,
      image: "/images/channa-pellet-pouch.png",
      stock: 5,
    });
    const priced = await priceOrder([
      { productId: PRODUCT_ID, quantity: 10 },
      { productId: String(second._id), quantity: 2 },
    ]);
    // Simulate another buyer taking the second product between pricing and payment.
    await updateProductById(String(second._id), { stock: 0 });

    await expect(
      placeOrder({
        customer,
        items: priced.items,
        subtotal: priced.subtotal,
        shipping: priced.shipping,
        total: priced.total,
        paymentMethod: "cod",
        orderStatus: "Confirmed",
      })
    ).rejects.toMatchObject({ status: 409 });

    expect(await productStock()).toBe(150);
  });

  it("fails with 503 in production when the database is unavailable", async () => {
    vi.stubEnv("NODE_ENV", "production");
    vi.stubEnv("MONGODB_URI", "");
    const errorSpy = vi.spyOn(console, "error").mockImplementation(() => {});
    await expect(getAllProducts()).rejects.toMatchObject({ status: 503 });
    errorSpy.mockRestore();
  });
});

describe("COD orders", () => {
  it("reserves stock and creates a confirmed unpaid order", async () => {
    const order = await createPricedOrder(2, "cod");
    expect(order.orderStatus).toBe("Confirmed");
    expect(order.paymentStatus).toBe("pending");
    expect(Number(order.total)).toBe(598);
    expect(await productStock()).toBe(148);

    const [listed] = await getUserOrders(undefined, customer.email);
    expect(listed.orderNumber).toBe(order.orderNumber);
  });

  it("exposes the success page only with the internal id", async () => {
    const order = await createPricedOrder(1, "cod");
    expect(await getOrderForSuccess(order._id)).not.toBeNull();
    expect(await getOrderForSuccess(order.orderNumber)).toBeNull();
  });

  it("marks a COD order paid when admin marks it Delivered and restores stock on cancel", async () => {
    const order = await createPricedOrder(1, "cod");
    expect(await productStock()).toBe(149);

    const delivered = await updateOrderByAdmin(order._id, { status: "Processing" });
    expect(delivered.orderStatus).toBe("Processing");
    await updateOrderByAdmin(order._id, { status: "Shipped", trackingNumber: "AWB123" });

    const final = await updateOrderByAdmin(order._id, { status: "Delivered" });
    expect(final.paymentStatus).toBe("completed");
    expect(final.paidAt).toBeTruthy();
    expect(final.trackingNumber).toBe("AWB123");

    // Delivered is terminal
    await expect(updateOrderByAdmin(order._id, { status: "Cancelled" })).rejects.toMatchObject({
      status: 400,
    });
    // Completed payments cannot be changed manually
    await expect(
      updateOrderByAdmin(order._id, { paymentStatus: "failed" })
    ).rejects.toMatchObject({ status: 400 });
  });

  it("restores stock when an active COD order is cancelled", async () => {
    const order = await createPricedOrder(3, "cod");
    expect(await productStock()).toBe(147);
    const cancelled = await updateOrderByAdmin(order._id, { status: "Cancelled" });
    expect(cancelled.orderStatus).toBe("Cancelled");
    expect(await productStock()).toBe(150);
  });
});

describe("online payment lifecycle", () => {
  const TOKEN = "checkout-token-abc123";

  it("creates a Pending order, confirms once, and hides the token hash", async () => {
    const order = await createPricedOrder(1, "online", { token: TOKEN });
    expect(order.orderStatus).toBe("Pending");
    expect(order.paymentStatus).toBe("pending");
    expect(order.checkoutTokenHash).toBeUndefined();
    expect(await productStock()).toBe(149);

    await setRazorpayOrderId(order._id, "order_RZP1");
    const byRzp = await getOrderByRazorpayOrderId("order_RZP1");
    expect(byRzp._id).toBe(order._id);

    const first = await confirmOnlinePayment({
      razorpayOrderId: "order_RZP1",
      razorpayPaymentId: "pay_RZP1",
    });
    expect(first?.changed).toBe(true);
    expect(first?.order.paymentStatus).toBe("completed");
    expect(first?.order.orderStatus).toBe("Confirmed");
    expect(first?.order.razorpayPaymentId).toBe("pay_RZP1");
    expect(first?.cancelledAfterPayment).toBe(false);

    const second = await confirmOnlinePayment({
      razorpayOrderId: "order_RZP1",
      razorpayPaymentId: "pay_RZP1",
    });
    expect(second?.changed).toBe(false);
  });

  it("does not confirm an unknown Razorpay order", async () => {
    expect(
      await confirmOnlinePayment({ razorpayOrderId: "order_missing", razorpayPaymentId: "pay_x" })
    ).toBeNull();
  });

  it("requires the checkout token to cancel and releases stock", async () => {
    const order = await createPricedOrder(2, "online", { token: TOKEN });
    expect(await productStock()).toBe(148);

    await expect(
      cancelPendingOnlineOrder({ orderId: order._id, token: "wrong-token" })
    ).rejects.toMatchObject({ status: 403 });

    const result = await cancelPendingOnlineOrder({ orderId: order._id, token: TOKEN });
    expect(result.cancelled).toBe(true);
    expect(result.order.orderStatus).toBe("Cancelled");
    expect(result.order.paymentStatus).toBe("failed");
    expect(await productStock()).toBe(150);

    // Idempotent second cancel
    const again = await cancelPendingOnlineOrder({ orderId: order._id, token: TOKEN });
    expect(again.cancelled).toBe(false);
  });

  it("refuses to cancel an order that is already paid", async () => {
    const order = await createPricedOrder(1, "online", { token: TOKEN });
    await setRazorpayOrderId(order._id, "order_RZP2");
    await confirmOnlinePayment({ razorpayOrderId: "order_RZP2", razorpayPaymentId: "pay_RZP2" });

    await expect(
      cancelPendingOnlineOrder({ orderId: order._id, token: TOKEN })
    ).rejects.toMatchObject({ status: 409 });
  });

  it("fetches the success page with a valid token even by order number", async () => {
    const order = await createPricedOrder(1, "online", { token: TOKEN });
    expect(await getOrderForSuccess(order.orderNumber, TOKEN)).not.toBeNull();
    expect(await getOrderForSuccess(order.orderNumber, "wrong-token")).toBeNull();
    expect(await getOrderForSuccess(order.orderNumber)).toBeNull();
  });

  it("records failed payment attempts without blocking a later success", async () => {
    const order = await createPricedOrder(1, "online");
    await setRazorpayOrderId(order._id, "order_RZP3");

    expect(
      await markOnlinePaymentFailed({
        razorpayOrderId: "order_RZP3",
        reason: "Insufficient funds",
      })
    ).toBe(true);
    const failed = await getOrderByRazorpayOrderId("order_RZP3");
    expect(failed.paymentStatus).toBe("failed");
    expect(failed.paymentError).toBe("Insufficient funds");

    // A later successful attempt (e.g. customer retried in the same window) wins.
    const confirmed = await confirmOnlinePayment({
      razorpayOrderId: "order_RZP3",
      razorpayPaymentId: "pay_RZP3",
    });
    expect(confirmed?.changed).toBe(true);
    expect(confirmed?.order.paymentStatus).toBe("completed");

    // Late failure webhooks can no longer override a completed payment.
    expect(
      await markOnlinePaymentFailed({ razorpayOrderId: "order_RZP3", reason: "late failure" })
    ).toBe(false);
  });

  it("cancelling a paid online order flags a pending refund and restores stock", async () => {
    const order = await createPricedOrder(1, "online");
    await setRazorpayOrderId(order._id, "order_RZP4");
    await confirmOnlinePayment({ razorpayOrderId: "order_RZP4", razorpayPaymentId: "pay_RZP4" });
    expect(await productStock()).toBe(149);

    const cancelled = await updateOrderByAdmin(order._id, {
      status: "Cancelled",
      refund: { status: "pending" },
    });
    expect(cancelled.orderStatus).toBe("Cancelled");
    expect(cancelled.paymentStatus).toBe("completed");
    expect(cancelled.refundStatus).toBe("pending");
    expect(await productStock()).toBe(150);

    const refunded = await updateOrderByAdmin(order._id, { refundStatus: "completed" });
    expect(refunded.refundStatus).toBe("completed");
    expect(refunded.refundedAt).toBeTruthy();

    // Refunds can only be recorded for paid online orders.
    const codOrder = await createPricedOrder(1, "cod");
    await expect(
      updateOrderByAdmin(codOrder._id, { refundStatus: "completed" })
    ).rejects.toMatchObject({ status: 400 });
  });

  it("flags a refund when a payment succeeds after the customer cancelled", async () => {
    const order = await createPricedOrder(2, "online", { token: TOKEN });
    await setRazorpayOrderId(order._id, "order_RZP5");
    const cancel = await cancelPendingOnlineOrder({ orderId: order._id, token: TOKEN });
    expect(cancel.cancelled).toBe(true);
    expect(await productStock()).toBe(150);

    const late = await confirmOnlinePayment({
      razorpayOrderId: "order_RZP5",
      razorpayPaymentId: "pay_late",
    });
    expect(late?.changed).toBe(true);
    expect(late?.cancelledAfterPayment).toBe(true);
    expect(late?.order.paymentStatus).toBe("completed");
    expect(late?.order.orderStatus).toBe("Cancelled");
    expect(late?.order.refundStatus).toBe("pending");
    // Stock must not be released twice for the same order.
    expect(await productStock()).toBe(150);

    const refunded = await updateOrderByAdmin(order._id, { refundStatus: "completed" });
    expect(refunded.refundStatus).toBe("completed");
    expect(refunded.refundedAt).toBeTruthy();
  });

  it("cancelling an unpaid online order marks the payment failed and restores stock", async () => {
    const order = await createPricedOrder(1, "online");
    const cancelled = await updateOrderByAdmin(order._id, { status: "Cancelled" });
    expect(cancelled.orderStatus).toBe("Cancelled");
    expect(cancelled.paymentStatus).toBe("failed");
    expect(await productStock()).toBe(150);
    await expect(
      updateOrderByAdmin(order._id, { paymentStatus: "completed" })
    ).rejects.toMatchObject({ status: 400 });
  });
});

describe("WhatsApp Pay (UPI) lifecycle", () => {
  const TOKEN = "whatsapp-token-abc123";

  it("reserves stock with a Pending order and confirms it once the owner marks it paid", async () => {
    const order = await createPricedOrder(2, "whatsapp", { token: TOKEN });
    expect(order.paymentMethod).toBe("whatsapp");
    expect(order.orderStatus).toBe("Pending");
    expect(order.paymentStatus).toBe("pending");
    expect(await productStock()).toBe(148);

    // The customer can open the payment page with the one-time token.
    expect(await getOrderForSuccess(order._id)).not.toBeNull();
    expect(await getOrderForSuccess(order.orderNumber, TOKEN)).not.toBeNull();

    const paid = await updateOrderByAdmin(order._id, {
      paymentStatus: "completed",
      paymentReference: "UTR-436712345678",
    });
    expect(paid.paymentStatus).toBe("completed");
    expect(paid.orderStatus).toBe("Confirmed");
    expect(paid.paidAt).toBeTruthy();
    expect(paid.paymentReference).toBe("UTR-436712345678");
    // Stock stays reserved for the confirmed order.
    expect(await productStock()).toBe(148);

    // Completed payments are locked.
    await expect(
      updateOrderByAdmin(order._id, { paymentStatus: "pending" })
    ).rejects.toMatchObject({ status: 400 });
  });

  it("lets the customer cancel an unpaid order with the token and releases stock", async () => {
    const order = await createPricedOrder(3, "whatsapp", { token: TOKEN });
    expect(await productStock()).toBe(147);

    await expect(
      cancelPendingOnlineOrder({ orderId: order._id, token: "wrong-token" })
    ).rejects.toMatchObject({ status: 403 });
    // The WhatsApp cancel endpoint cannot cancel Razorpay orders.
    await expect(
      cancelPendingOnlineOrder({ orderId: order._id, token: TOKEN, paymentMethod: "online" })
    ).rejects.toMatchObject({ status: 400 });

    const result = await cancelPendingOnlineOrder({
      orderId: order._id,
      token: TOKEN,
      paymentMethod: "whatsapp",
    });
    expect(result.cancelled).toBe(true);
    expect(result.order.orderStatus).toBe("Cancelled");
    expect(result.order.paymentStatus).toBe("failed");
    expect(await productStock()).toBe(150);

    // Idempotent second cancel, and a cancelled order can never be marked paid.
    const again = await cancelPendingOnlineOrder({
      orderId: order._id,
      token: TOKEN,
      paymentMethod: "whatsapp",
    });
    expect(again.cancelled).toBe(false);
    await expect(
      updateOrderByAdmin(order._id, { paymentStatus: "completed" })
    ).rejects.toMatchObject({ status: 400 });
  });

  it("marks an unpaid WhatsApp order failed when the store cancels it", async () => {
    const order = await createPricedOrder(1, "whatsapp", { token: TOKEN });
    const cancelled = await updateOrderByAdmin(order._id, { status: "Cancelled" });
    expect(cancelled.orderStatus).toBe("Cancelled");
    expect(cancelled.paymentStatus).toBe("failed");
    expect(await productStock()).toBe(150);
  });

  it("flags a manual refund when a paid WhatsApp order is cancelled", async () => {
    const order = await createPricedOrder(1, "whatsapp", { token: TOKEN });
    await updateOrderByAdmin(order._id, { paymentStatus: "completed" });
    expect(await productStock()).toBe(149);

    const cancelled = await updateOrderByAdmin(order._id, { status: "Cancelled" });
    expect(cancelled.orderStatus).toBe("Cancelled");
    expect(cancelled.paymentStatus).toBe("completed");
    expect(cancelled.refundStatus).toBe("pending");
    expect(await productStock()).toBe(150);

    const refunded = await updateOrderByAdmin(order._id, { refundStatus: "completed" });
    expect(refunded.refundStatus).toBe("completed");
    expect(refunded.refundedAt).toBeTruthy();
  });

  it("still refuses manual refunds on unpaid orders", async () => {
    const order = await createPricedOrder(1, "whatsapp", { token: TOKEN });
    await expect(
      updateOrderByAdmin(order._id, { refundStatus: "completed" })
    ).rejects.toMatchObject({ status: 400 });
  });
});

describe("reviews, users and newsletter", () => {
  it("computes product ratings from approved reviews only", async () => {
    const user = await createUserAccount({
      name: "Rahul",
      email: "rahul@example.com",
      password: "hashed",
    });
    const review = await addReview({
      product: "channa-pellet",
      userId: user._id,
      userName: user.name,
      userEmail: user.email,
      rating: 4,
      comment: "Great pellets, my Channa finished them quickly.",
      verifiedPurchase: false,
      isApproved: false,
    });

    expect(await getReviewsForProduct("channa-pellet")).toHaveLength(0);
    let product = await getProductBySlugOrId("channa-pellet");
    expect(product.reviewCount).toBe(0);
    expect(product.rating).toBe(0);
    expect((await getAllReviewsAdmin())).toHaveLength(1);

    await updateReviewApproval(String(review._id), true);
    const approved = await getReviewsForProduct("channa-pellet");
    expect(approved).toHaveLength(1);
    expect(approved[0].verifiedPurchase).toBe(false);
    product = await getProductBySlugOrId("channa-pellet");
    expect(product.rating).toBe(4);
    expect(product.reviewCount).toBe(1);

    // One review per user per product
    await expect(
      addReview({
        product: "channa-pellet",
        userId: user._id,
        userName: user.name,
        userEmail: user.email,
        rating: 5,
        comment: "Trying to post a second review for the same product.",
        verifiedPurchase: false,
        isApproved: false,
      })
    ).rejects.toMatchObject({ status: 409 });
  });

  it("marks verified purchase only for a Delivered order with the product", async () => {
    const product = await getProductBySlugOrId("channa-pellet");
    const order = await createPricedOrder(1, "cod", { email: "buyer@example.com" });
    expect(await hasPurchasedProduct("buyer@example.com", product)).toBe(false);

    await updateOrderByAdmin(order._id, { status: "Processing" });
    await updateOrderByAdmin(order._id, { status: "Shipped" });
    await updateOrderByAdmin(order._id, { status: "Delivered" });
    expect(await hasPurchasedProduct("BUYER@example.com", product)).toBe(true);
    expect(await hasPurchasedProduct("someone@example.com", product)).toBe(false);
  });

  it("subscribes emails idempotently and scopes orders by user", async () => {
    expect(await subscribeNewsletter("User@Example.com")).toBe(true);
    expect(await subscribeNewsletter("user@example.com")).toBe(true);

    const user = await createUserAccount({
      name: "Rahul",
      email: "rahul@example.com",
      password: "hashed",
    });
    await createPricedOrder(1, "cod", { userId: user._id, email: "rahul@example.com" });
    expect(await getUserOrders(user._id)).toHaveLength(1);
    expect(await getUserOrders(undefined, "rahul@example.com")).toHaveLength(1);
    expect(await getUserOrders("someone-else")).toHaveLength(0);
    expect(await getUserOrders(undefined, "nobody@example.com")).toHaveLength(0);
  });

  it("stores order notifications", async () => {
    const notif = await createOrderNotification({
      orderId: "ord-1",
      orderNumber: "CP-TEST-1",
      title: "New Order",
      message: "New order received",
      emailStatus: "pending",
    });
    expect(notif._id).toBeTruthy();
    expect(notif.emailStatus).toBe("pending");
  });
});

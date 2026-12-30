import { describe, expect, it } from "vitest";
import {
  adminReviewUpdateSchema,
  contactSchema,
  createCodOrderSchema,
  createPaymentOrderSchema,
  customerSchema,
  loginSchema,
  newsletterSchema,
  orderUpdateSchema,
  paymentCancelSchema,
  paymentVerifySchema,
  productCreateSchema,
  productUpdateSchema,
  registerSchema,
  reviewCreateSchema,
} from "@/lib/validation";

const validCustomer = {
  name: "Rahul Sharma",
  email: "Rahul@Example.com",
  phone: "+91 98765 43210",
  address: "12, Anna Nagar Main Road",
  city: "Chennai",
  state: "Tamil Nadu",
  pincode: "600040",
};

describe("auth schemas", () => {
  it("normalises email and rejects short passwords", () => {
    const ok = registerSchema.parse({
      name: "Rahul",
      email: "  Rahul@Example.com ",
      password: "password123",
    });
    expect(ok.email).toBe("rahul@example.com");
    expect(ok.phone).toBe("");

    const short = registerSchema.safeParse({
      name: "Rahul",
      email: "rahul@example.com",
      password: "1234567",
    });
    expect(short.success).toBe(false);
  });

  it("rejects invalid login email", () => {
    expect(loginSchema.safeParse({ email: "not-an-email", password: "x" }).success).toBe(false);
    expect(loginSchema.safeParse({ email: "a@b.co", password: "x" }).success).toBe(true);
  });
});

describe("checkout schemas", () => {
  it("accepts a valid customer and normalises email/pincode trimming", () => {
    const parsed = customerSchema.parse({ ...validCustomer, pincode: " 600040 " });
    expect(parsed.email).toBe("rahul@example.com");
    expect(parsed.pincode).toBe("600040");
  });

  it("rejects invalid pincode and phone", () => {
    expect(customerSchema.safeParse({ ...validCustomer, pincode: "60004" }).success).toBe(false);
    expect(customerSchema.safeParse({ ...validCustomer, phone: "abc" }).success).toBe(false);
  });

  it("requires at least one product and enforces max quantity", () => {
    expect(createPaymentOrderSchema.safeParse({ customer: validCustomer, products: [] }).success).toBe(
      false
    );
    expect(
      createPaymentOrderSchema.safeParse({
        customer: validCustomer,
        products: [{ productId: "p1", quantity: 51 }],
      }).success
    ).toBe(false);
    expect(
      createPaymentOrderSchema.safeParse({
        customer: validCustomer,
        products: [{ productId: "p1", quantity: 50 }],
      }).success
    ).toBe(true);
  });

  it("coerces string quantities and rejects decimals", () => {
    const ok = createPaymentOrderSchema.safeParse({
      customer: validCustomer,
      products: [{ productId: "p1", quantity: "2" }],
    });
    expect(ok.success).toBe(true);
    if (ok.success) expect(ok.data.products[0].quantity).toBe(2);

    expect(
      createPaymentOrderSchema.safeParse({
        customer: validCustomer,
        products: [{ productId: "p1", quantity: 1.5 }],
      }).success
    ).toBe(false);
  });

  it("accepts COD payloads only with cod/absent paymentMethod", () => {
    const base = { customer: validCustomer, products: [{ productId: "p1", quantity: 1 }] };
    expect(createCodOrderSchema.safeParse(base).success).toBe(true);
    expect(createCodOrderSchema.safeParse({ ...base, paymentMethod: "cod" }).success).toBe(true);
    expect(createCodOrderSchema.safeParse({ ...base, paymentMethod: "online" }).success).toBe(false);
  });

  it("validates order notes length", () => {
    expect(
      customerSchema.safeParse({ ...validCustomer, notes: "x".repeat(501) }).success
    ).toBe(false);
  });
});

describe("payment schemas", () => {
  it("requires all three Razorpay callback fields", () => {
    expect(
      paymentVerifySchema.safeParse({
        razorpay_order_id: "order_123456",
        razorpay_payment_id: "pay_123456",
        razorpay_signature: "a".repeat(64),
      }).success
    ).toBe(true);
    expect(paymentVerifySchema.safeParse({ razorpay_order_id: "order_123456" }).success).toBe(false);
  });

  it("requires an order id and token for cancel", () => {
    expect(paymentCancelSchema.safeParse({ orderId: "ord-1", token: "short" }).success).toBe(false);
    expect(
      paymentCancelSchema.safeParse({ orderId: "ord-1", token: "long-enough-token" }).success
    ).toBe(true);
  });
});

describe("product schemas", () => {
  const baseProduct = {
    name: "Channa Pellet",
    slug: "channa-pellet",
    description: "Premium pellet food for Channa fish.",
    price: 299,
    image: "/images/channa-pellet-pouch.png",
  };

  it("applies defaults on create", () => {
    const parsed = productCreateSchema.parse(baseProduct);
    expect(parsed.weight).toBe("250g");
    expect(parsed.category).toBe("Fish Food");
    expect(parsed.stock).toBe(100);
    expect(parsed.isActive).toBe(true);
    expect(parsed.isFeatured).toBe(true);
    expect(parsed.tagline).toBeUndefined();
  });

  it("normalises slug and rejects invalid slugs", () => {
    const parsed = productCreateSchema.parse({ ...baseProduct, slug: " Channa-Pellet " });
    expect(parsed.slug).toBe("channa-pellet");
    expect(
      productCreateSchema.safeParse({ ...baseProduct, slug: "Bad Slug!" }).success
    ).toBe(false);
  });

  it("partial updates never inject create defaults", () => {
    const parsed = productUpdateSchema.parse({ price: 349 }) as Record<string, unknown>;
    expect(parsed).toEqual({ price: 349 });
    expect("stock" in parsed).toBe(false);
    expect(productUpdateSchema.safeParse({}).success).toBe(false);
  });

  it("rejects negative stock and empty description", () => {
    expect(productUpdateSchema.safeParse({ stock: -1 }).success).toBe(false);
    expect(productUpdateSchema.safeParse({ description: "short" }).success).toBe(false);
  });
});

describe("review, contact and newsletter schemas", () => {
  it("defaults review product to channa-pellet and bounds rating", () => {
    const parsed = reviewCreateSchema.parse({ rating: 5, comment: "My Channa loves these pellets!" });
    expect(parsed.product).toBe("channa-pellet");
    expect(reviewCreateSchema.safeParse({ rating: 6, comment: "Long enough comment" }).success).toBe(
      false
    );
    expect(reviewCreateSchema.safeParse({ rating: 4, comment: "too short" }).success).toBe(false);
  });

  it("validates admin review updates", () => {
    expect(adminReviewUpdateSchema.safeParse({ isApproved: true }).success).toBe(true);
    expect(adminReviewUpdateSchema.safeParse({ isApproved: "yes" }).success).toBe(false);
  });

  it("validates contact and newsletter payloads", () => {
    expect(
      contactSchema.safeParse({
        name: "Rahul",
        email: "rahul@example.com",
        subject: "Bulk order",
        message: "I would like to order 20 packs for my store.",
      }).success
    ).toBe(true);
    expect(contactSchema.safeParse({ name: "R", email: "bad", subject: "Hi", message: "x" }).success).toBe(
      false
    );
    expect(newsletterSchema.safeParse({ email: "User@Example.com" }).success).toBe(true);
  });
});

describe("order update schema", () => {
  it("accepts valid status and tracking updates", () => {
    expect(orderUpdateSchema.safeParse({ status: "Shipped" }).success).toBe(true);
    expect(orderUpdateSchema.safeParse({ paymentStatus: "completed" }).success).toBe(true);
    expect(orderUpdateSchema.safeParse({ trackingNumber: "AWB123" }).success).toBe(true);
  });

  it("rejects unknown statuses and empty payloads", () => {
    expect(orderUpdateSchema.safeParse({ status: "Refunded" }).success).toBe(false);
    expect(orderUpdateSchema.safeParse({}).success).toBe(false);
  });
});

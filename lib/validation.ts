import { z } from "zod";
import { ORDER_STATUSES, PAYMENT_STATUSES } from "./constants";
import { MAX_DISTINCT_ITEMS, MAX_QTY_PER_ITEM } from "./pricing";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const SLUG_REGEX = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const PHONE_REGEX = /^\+?[0-9][0-9\s-]{6,18}$/;

export const emailSchema = z
  .string()
  .trim()
  .max(254, "Email address is too long.")
  .regex(EMAIL_REGEX, "Please enter a valid email address.")
  .transform((value) => value.toLowerCase());

const nameSchema = z
  .string()
  .trim()
  .min(2, "Name must be at least 2 characters.")
  .max(80, "Name is too long.");

const phoneSchema = z
  .string()
  .trim()
  .max(20, "Phone number is too long.")
  .regex(PHONE_REGEX, "Please enter a valid phone number.");

/* ---------------------------------- Auth --------------------------------- */

export const registerSchema = z.object({
  name: nameSchema,
  email: emailSchema,
  password: z
    .string()
    .min(8, "Password must be at least 8 characters.")
    .max(72, "Password must be at most 72 characters."),
  phone: z
    .string()
    .trim()
    .max(20, "Phone number is too long.")
    .regex(/^(?:\+?[0-9][0-9\s-]{6,18})?$/, "Please enter a valid phone number.")
    .optional()
    .default(""),
});

export const loginSchema = z.object({
  email: emailSchema,
  password: z.string().min(1, "Password is required.").max(200),
});

/* -------------------------------- Checkout ------------------------------- */

export const customerSchema = z.object({
  name: nameSchema,
  email: emailSchema,
  phone: phoneSchema,
  address: z
    .string()
    .trim()
    .min(5, "Please enter a complete street address.")
    .max(250, "Address is too long."),
  city: z.string().trim().min(2, "City is required.").max(80),
  state: z.string().trim().min(2, "State is required.").max(80),
  pincode: z
    .string()
    .trim()
    .regex(/^\d{6}$/, "Please enter a valid 6-digit PIN code."),
  notes: z.string().trim().max(500, "Order notes are too long.").optional().default(""),
});

export const checkoutItemSchema = z.object({
  productId: z.string().trim().min(1, "Invalid product.").max(120),
  quantity: z.coerce
    .number()
    .int("Quantity must be a whole number.")
    .min(1, "Quantity must be at least 1.")
    .max(MAX_QTY_PER_ITEM, `You can order at most ${MAX_QTY_PER_ITEM} units of a product.`),
});

const productsSchema = z
  .array(checkoutItemSchema)
  .min(1, "Your cart is empty.")
  .max(MAX_DISTINCT_ITEMS, "Too many different items in one order.");

export const createCodOrderSchema = z.object({
  customer: customerSchema,
  products: productsSchema,
  paymentMethod: z.literal("cod").optional(),
});

export const createPaymentOrderSchema = z.object({
  customer: customerSchema,
  products: productsSchema,
});

/* ------------------------------- Payments -------------------------------- */

export const paymentVerifySchema = z.object({
  razorpay_order_id: z.string().trim().min(5).max(120),
  razorpay_payment_id: z.string().trim().min(5).max(120),
  razorpay_signature: z.string().trim().min(10).max(300),
});

export const paymentCancelSchema = z.object({
  orderId: z.string().trim().min(1).max(120),
  token: z.string().trim().min(10).max(200),
});

/* -------------------------------- Products ------------------------------- */

const stringListSchema = (maxItems: number, maxLength: number) =>
  z.array(z.string().trim().min(1).max(maxLength)).max(maxItems);

const specificationSchema = z.object({
  key: z.string().trim().min(1).max(60),
  value: z.string().trim().min(1).max(200),
});

const productFields = {
  name: z.string().trim().min(2, "Product name is required.").max(120),
  slug: z
    .string()
    .trim()
    .toLowerCase()
    .max(80)
    .regex(SLUG_REGEX, "Slug may only contain lowercase letters, numbers and hyphens."),
  tagline: z.string().trim().max(160),
  description: z.string().trim().min(10, "Description must be at least 10 characters.").max(3000),
  price: z.coerce.number().finite().min(1, "Price must be greater than zero.").max(1_000_000),
  originalPrice: z.coerce.number().finite().min(0).max(1_000_000),
  image: z.string().trim().min(1, "Image path is required.").max(500),
  additionalImages: z.array(z.string().trim().min(1).max(500)).max(10),
  weight: z.string().trim().min(1).max(30),
  category: z.string().trim().min(1).max(60),
  targetFish: z.string().trim().max(200),
  stock: z.coerce.number().int().min(0).max(100_000),
  specifications: z.array(specificationSchema).max(40),
  feedingInstructions: stringListSchema(30, 300),
  benefits: stringListSchema(30, 300),
  ingredients: stringListSchema(50, 120),
  isActive: z.boolean(),
  isFeatured: z.boolean(),
};

const optionalProductFields = {
  slug: productFields.slug.optional(),
  tagline: productFields.tagline.optional(),
  originalPrice: productFields.originalPrice.optional(),
  additionalImages: productFields.additionalImages.optional(),
  targetFish: productFields.targetFish.optional(),
  specifications: productFields.specifications.optional(),
  feedingInstructions: productFields.feedingInstructions.optional(),
  benefits: productFields.benefits.optional(),
  ingredients: productFields.ingredients.optional(),
};

export const productCreateSchema = z.object({
  ...productFields,
  ...optionalProductFields,
  weight: productFields.weight.default("250g"),
  category: productFields.category.default("Fish Food"),
  stock: productFields.stock.default(100),
  isActive: productFields.isActive.default(true),
  isFeatured: productFields.isFeatured.default(true),
});

// Built from the default-free field map so partial updates never re-inject defaults
// (for example, updating only the price must not reset stock back to 100).
export const productUpdateSchema = z
  .object(productFields)
  .partial()
  .refine((value) => Object.keys(value).length > 0, "Provide at least one field to update.");

/* -------------------------------- Reviews -------------------------------- */

export const reviewCreateSchema = z.object({
  product: z
    .string()
    .trim()
    .toLowerCase()
    .max(100)
    .regex(SLUG_REGEX, "Invalid product.")
    .optional()
    .default("channa-pellet"),
  rating: z.coerce
    .number()
    .int("Rating must be a whole number.")
    .min(1, "Rating must be between 1 and 5.")
    .max(5, "Rating must be between 1 and 5."),
  comment: z
    .string()
    .trim()
    .min(10, "Review must be at least 10 characters.")
    .max(1000, "Review is too long."),
});

export const adminReviewUpdateSchema = z.object({
  isApproved: z.boolean(),
});

/* -------------------------- Newsletter & Contact ------------------------- */

export const newsletterSchema = z.object({
  email: emailSchema,
});

export const contactSchema = z.object({
  name: nameSchema,
  email: emailSchema,
  subject: z.string().trim().min(3, "Subject is required.").max(120),
  message: z
    .string()
    .trim()
    .min(10, "Message must be at least 10 characters.")
    .max(2000, "Message is too long."),
});

/* --------------------------------- Orders -------------------------------- */

export const orderUpdateSchema = z
  .object({
    status: z.enum(ORDER_STATUSES).optional(),
    paymentStatus: z.enum(PAYMENT_STATUSES).optional(),
    trackingNumber: z.string().trim().max(80).optional(),
    /** UPI transaction ID / UTR recorded when confirming a WhatsApp Pay order. */
    paymentReference: z.string().trim().max(80).optional(),
    refundStatus: z.enum(["pending", "completed", "failed"]).optional(),
  })
  .refine(
    (value) =>
      value.status !== undefined ||
      value.paymentStatus !== undefined ||
      value.trackingNumber !== undefined ||
      value.paymentReference !== undefined ||
      value.refundStatus !== undefined,
    "Provide at least one field to update."
  );

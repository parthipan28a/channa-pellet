import crypto from "node:crypto";
import connectToDatabase, { isProductionRuntime } from "./mongodb";
import Product from "@/models/Product";
import User from "@/models/User";
import Order from "@/models/Order";
import Review from "@/models/Review";
import Newsletter from "@/models/Newsletter";
import Notification from "@/models/Notification";
import { hashPassword } from "./auth";
import { AppError } from "./api";
import { calculateTotals, MAX_QTY_PER_ITEM } from "./pricing";
import {
  canTransitionOrderStatus,
  isPrepaidPaymentMethod,
  PRIMARY_PRODUCT_SLUG,
  type OrderStatus,
  type PaymentMethod,
  type PaymentStatus,
} from "./constants";
import { CHANNA_PELLET_DETAILS } from "./product-details";
import type { PublicUser, StoreReview } from "./types";

/* -------------------------------------------------------------------------- */
/*  Seed data                                                                 */
/* -------------------------------------------------------------------------- */

export const INITIAL_PRODUCTS = [
  {
    _id: "prod-channa-pellet-250g",
    name: "Channa Pellet",
    slug: PRIMARY_PRODUCT_SLUG,
    tagline: "POWERFUL NUTRITION. HEALTHY CHANNA.",
    description:
      "Channa Spectrum Channa Pellet is a daily fish food formulated for Channa. Each 250g pack contains 2mm slow-sinking pellets.",
    price: Number(process.env.NEXT_PUBLIC_DEFAULT_PRODUCT_PRICE) || 299,
    originalPrice: 399,
    image: "/images/channa-pellet-pouch.png",
    additionalImages: [
      "/images/channa-pellet-pouch.png",
      "/images/channa-pellet-poster.jpeg",
    ],
    weight: CHANNA_PELLET_DETAILS.weight,
    category: "Fish Food",
    targetFish:
      "Channa fish (All Snakehead species: Barca, Marulioides, Bleheri, Auranti, etc.)",
    stock: 150,
    specifications: [...CHANNA_PELLET_DETAILS.specifications],
    ingredients: [...CHANNA_PELLET_DETAILS.ingredients],
    feedingInstructions: [
      "Feed 1 to 2 times daily depending on fish size and water temperature.",
      "Give only what your Channa fish can consume within 2-3 minutes.",
      "Avoid overfeeding to maintain clean, clear aquarium water.",
      "Remove any uneaten food promptly to prevent water contamination.",
    ],
    benefits: [
      "Daily fish nutrition formulated specifically for predatory Channa habits",
      "Easy-to-digest pellets that help reduce tank water fouling",
      "Convenient 250g moisture-lock resealable package to preserve freshness",
      "Natural scent and texture that encourages instinctual feeding response",
      "Balanced daily maintenance for active, lively aquarium fish",
    ],
    isActive: true,
    isFeatured: true,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
];

/* -------------------------------------------------------------------------- */
/*  Dev-only in-memory fallback                                               */
/*  In production every read/write is served by MongoDB; if the database is   */
/*  unreachable the request fails with 503 instead of silently using fakes.   */
/* -------------------------------------------------------------------------- */

interface MemoryStore {
  products: any[];
  users: any[];
  orders: any[];
  reviews: any[];
  newsletters: string[];
  notifications: any[];
}

declare global {
  var memoryStore: MemoryStore | undefined;
}

if (!globalThis.memoryStore) {
  globalThis.memoryStore = {
    products: INITIAL_PRODUCTS.map((product) => ({ ...product })),
    users: [],
    orders: [],
    reviews: [],
    newsletters: [],
    notifications: [],
  };
}

const memStore: MemoryStore = globalThis.memoryStore;

let memoryAdminPromise: Promise<void> | null = null;

function ensureMemoryAdmin(): Promise<void> {
  if (!memoryAdminPromise) {
    memoryAdminPromise = (async () => {
      const adminEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase();
      const adminPassword = process.env.ADMIN_PASSWORD;
      if (!adminEmail || !adminPassword) {
        console.warn("[Admin] Memory seed skipped: ADMIN_EMAIL and ADMIN_PASSWORD must be configured.");
        return;
      }
      if (memStore.users.some((u) => String(u.email).toLowerCase() === adminEmail)) return;

      const hashedPassword = await hashPassword(adminPassword);
      if (memStore.users.some((u) => String(u.email).toLowerCase() === adminEmail)) return;

      memStore.users.push({
        _id: "admin-user-001",
        name: "Admin",
        email: adminEmail,
        password: hashedPassword,
        role: "admin",
        phone: "",
        createdAt: new Date().toISOString(),
      });
    })().catch((err) => {
      memoryAdminPromise = null;
      console.error("[Admin] Memory seed failed:", err);
    });
  }
  return memoryAdminPromise;
}

let mongoSeeded = false;
let mongoSeedPromise: Promise<void> | null = null;

async function seedMongo() {
  const productCount = await Product.countDocuments();
  if (productCount === 0) {
    const seedProduct: Record<string, unknown> = { ...INITIAL_PRODUCTS[0] };
    delete seedProduct._id;
    await Product.create(seedProduct);
  }

  const adminEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const adminPassword = process.env.ADMIN_PASSWORD;
  if (!adminEmail || !adminPassword) {
    console.warn("[MongoDB] Admin seed skipped: ADMIN_EMAIL and ADMIN_PASSWORD must be configured.");
    return;
  }

  const existingAdmin = await User.findOne({ email: adminEmail }).lean();
  if (!existingAdmin) {
    const hashedPassword = await hashPassword(adminPassword);
    await User.create({
      name: "Admin",
      email: adminEmail,
      password: hashedPassword,
      role: "admin",
      phone: "",
    });
  }
}

async function ensureMongoSeeded(): Promise<void> {
  if (mongoSeeded) return;
  if (!mongoSeedPromise) {
    mongoSeedPromise = seedMongo()
      .then(() => {
        mongoSeeded = true;
      })
      .finally(() => {
        mongoSeedPromise = null;
      });
  }
  await mongoSeedPromise;
}

/**
 * Returns true when MongoDB is available. In production a missing/unreachable
 * database throws 503; the in-memory fallback only exists for local dev.
 */
async function getDb(): Promise<boolean> {
  const { isConnected, error } = await connectToDatabase();
  if (isConnected) {
    await ensureMongoSeeded();
    return true;
  }

  if (isProductionRuntime()) {
    console.error("[store] Database unavailable:", error || "unknown error");
    throw new AppError(
      "Our store database is temporarily unavailable. Please try again in a moment.",
      503
    );
  }

  await ensureMemoryAdmin();
  return false;
}

function jsonClone<T>(value: T): T {
  return JSON.parse(JSON.stringify(value)) as T;
}

function isObjectId(value: unknown): value is string {
  return typeof value === "string" && /^[0-9a-fA-F]{24}$/.test(value);
}

export function sha256Hex(value: string): string {
  return crypto.createHash("sha256").update(value).digest("hex");
}

/** Test-only helper: clears the dev in-memory store back to its initial state. */
export function resetMemoryStoreForTests(): void {
  memStore.products = INITIAL_PRODUCTS.map((product) => ({ ...product }));
  memStore.users = [];
  memStore.orders = [];
  memStore.reviews = [];
  memStore.newsletters = [];
  memStore.notifications = [];
  memoryAdminPromise = null;
  mongoSeeded = false;
  mongoSeedPromise = null;
}

function safeEqualHex(a: string, b: string): boolean {
  if (typeof a !== "string" || typeof b !== "string" || a.length !== b.length) return false;
  try {
    return crypto.timingSafeEqual(Buffer.from(a, "utf8"), Buffer.from(b, "utf8"));
  } catch {
    return false;
  }
}

function sanitizeOrder(order: any): any {
  if (!order) return null;
  const clone = jsonClone(order);
  delete clone.checkoutTokenHash;
  return clone;
}

export function slugify(value: string): string {
  return (
    String(value || "")
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 80) || "product"
  );
}

/* -------------------------------------------------------------------------- */
/*  Ratings (computed from approved reviews)                                  */
/* -------------------------------------------------------------------------- */

interface RatingSummary {
  rating: number;
  reviewCount: number;
}

type RatingMap = Map<string, RatingSummary>;

async function getRatingMapMongo(slugs: string[]): Promise<RatingMap> {
  const map: RatingMap = new Map();
  if (slugs.length === 0) return map;

  const rows = await Review.aggregate([
    { $match: { isApproved: true, product: { $in: slugs } } },
    {
      $group: {
        _id: "$product",
        avg: { $avg: "$rating" },
        count: { $sum: 1 },
      },
    },
  ]);

  for (const row of rows) {
    map.set(String(row._id), {
      rating: Math.round(Number(row.avg) * 10) / 10,
      reviewCount: Number(row.count) || 0,
    });
  }
  return map;
}

function getRatingMapMemory(slugs: string[]): RatingMap {
  const map: RatingMap = new Map();
  const wanted = new Set(slugs);
  const groups = new Map<string, { sum: number; count: number }>();

  for (const review of memStore.reviews) {
    if (!review.isApproved || !wanted.has(review.product)) continue;
    const current = groups.get(review.product) || { sum: 0, count: 0 };
    current.sum += Number(review.rating) || 0;
    current.count += 1;
    groups.set(review.product, current);
  }

  for (const [slug, group] of groups) {
    map.set(slug, {
      rating: group.count > 0 ? Math.round((group.sum / group.count) * 10) / 10 : 0,
      reviewCount: group.count,
    });
  }
  return map;
}

function attachRatings<T extends Record<string, any>>(products: T[], map: RatingMap): T[] {
  for (const product of products) {
    const summary = map.get(String(product.slug));
    (product as Record<string, any>).rating = summary?.rating ?? 0;
    (product as Record<string, any>).reviewCount = summary?.reviewCount ?? 0;
  }
  return products;
}

/* -------------------------------------------------------------------------- */
/*  Products                                                                  */
/* -------------------------------------------------------------------------- */

export async function getAllProducts(includeInactive = false): Promise<any[]> {
  const mongo = await getDb();

  if (mongo) {
    const query = includeInactive ? {} : { isActive: true };
    const products = jsonClone<any[]>(
      await Product.find(query).sort({ isFeatured: -1, createdAt: -1 }).lean()
    );
    const map = await getRatingMapMongo(products.map((p) => p.slug));
    return attachRatings(products, map);
  }

  const products = jsonClone<any[]>(
    includeInactive ? memStore.products : memStore.products.filter((p) => p.isActive !== false)
  );
  const map = getRatingMapMemory(products.map((p) => p.slug));
  return attachRatings(products, map);
}

/**
 * Look up a product by slug or MongoDB id. Returns null when no matching
 * product exists — there is no "random first product" fallback.
 */
export async function getProductBySlugOrId(
  idOrSlug: string,
  options: { includeInactive?: boolean } = {}
): Promise<any | null> {
  const key = String(idOrSlug || "").trim();
  if (!key) return null;

  const mongo = await getDb();

  if (mongo) {
    const or: Record<string, unknown>[] = [{ slug: key.toLowerCase() }];
    if (isObjectId(key)) or.push({ _id: key });

    const filter: Record<string, unknown> = { $or: or };
    if (!options.includeInactive) filter.isActive = true;

    const product = await Product.findOne(filter).lean();
    if (!product) return null;

    const map = await getRatingMapMongo([(product as any).slug]);
    return attachRatings([jsonClone(product) as any], map)[0];
  }

  const lower = key.toLowerCase();
  const product = memStore.products.find(
    (p) => p.slug === lower || String(p._id) === key
  );
  if (!product) return null;
  if (!options.includeInactive && product.isActive === false) return null;

  const map = getRatingMapMemory([product.slug]);
  return attachRatings([jsonClone(product) as any], map)[0];
}

export async function createProduct(data: Record<string, any>): Promise<any> {
  const mongo = await getDb();
  const slug = data.slug ? slugify(data.slug) : slugify(data.name);

  if (mongo) {
    try {
      const created = await Product.create({ ...data, slug });
      return jsonClone(created);
    } catch (err: any) {
      if (err?.code === 11000) {
        throw new AppError("A product with this slug already exists.", 409);
      }
      throw err;
    }
  }

  if (memStore.products.some((p) => p.slug === slug)) {
    throw new AppError("A product with this slug already exists.", 409);
  }

  const now = new Date().toISOString();
  const newProduct = {
    ...data,
    slug,
    _id: `prod-${Date.now()}-${crypto.randomInt(1000, 9999)}`,
    createdAt: now,
    updatedAt: now,
  };
  memStore.products.push(newProduct);
  return jsonClone(newProduct);
}

export async function updateProductById(id: string, data: Record<string, any>): Promise<any> {
  const mongo = await getDb();

  if (mongo) {
    if (!isObjectId(id)) throw new AppError("Product not found.", 404);
    try {
      const updated = await Product.findByIdAndUpdate(
        id,
        { $set: data },
        { new: true, runValidators: true }
      ).lean();
      if (!updated) throw new AppError("Product not found.", 404);
      return jsonClone(updated);
    } catch (err: any) {
      if (err?.code === 11000) {
        throw new AppError("A product with this slug already exists.", 409);
      }
      throw err;
    }
  }

  const index = memStore.products.findIndex((p) => String(p._id) === id);
  if (index < 0) throw new AppError("Product not found.", 404);

  if (
    data.slug &&
    memStore.products.some((p, i) => i !== index && p.slug === data.slug)
  ) {
    throw new AppError("A product with this slug already exists.", 409);
  }

  memStore.products[index] = {
    ...memStore.products[index],
    ...data,
    updatedAt: new Date().toISOString(),
  };
  return jsonClone(memStore.products[index]);
}

export async function deleteProductById(id: string): Promise<void> {
  const mongo = await getDb();

  if (mongo) {
    const or: Record<string, unknown>[] = [{ slug: String(id).toLowerCase() }];
    if (isObjectId(id)) or.push({ _id: id });
    const deleted = await Product.findOneAndDelete({ $or: or }).lean();
    if (!deleted) throw new AppError("Product not found.", 404);
    await Review.deleteMany({ product: (deleted as any).slug });
    return;
  }

  const index = memStore.products.findIndex(
    (p) => String(p._id) === id || p.slug === String(id).toLowerCase()
  );
  if (index < 0) throw new AppError("Product not found.", 404);
  const [removed] = memStore.products.splice(index, 1);
  memStore.reviews = memStore.reviews.filter((r) => r.product !== removed.slug);
}

/* -------------------------------------------------------------------------- */
/*  Order pricing & stock                                                     */
/* -------------------------------------------------------------------------- */

export interface CustomerDetails {
  name: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  state: string;
  pincode: string;
  notes?: string;
}

export interface PricedOrderItem {
  productId: string;
  slug: string;
  name: string;
  price: number;
  quantity: number;
  image: string;
  weight: string;
}

export interface PricedOrder {
  items: PricedOrderItem[];
  subtotal: number;
  shipping: number;
  total: number;
  itemCount: number;
}

/**
 * Resolve client-supplied product ids against the live catalog, aggregate
 * duplicate lines, verify stock and compute totals on the server.
 */
export async function priceOrder(
  rawItems: { productId: string; quantity: number }[]
): Promise<PricedOrder> {
  const aggregated = new Map<string, { product: any; quantity: number }>();

  for (const raw of rawItems) {
    const product = await getProductBySlugOrId(raw.productId, { includeInactive: false });
    if (!product) {
      throw new AppError("One of the products in your cart is no longer available.", 400);
    }

    const key = String(product._id);
    const quantity = (aggregated.get(key)?.quantity || 0) + raw.quantity;

    if (quantity > MAX_QTY_PER_ITEM) {
      throw new AppError(
        `You can order at most ${MAX_QTY_PER_ITEM} units of ${product.name} in one order.`,
        400
      );
    }

    const stock = typeof product.stock === "number" ? product.stock : 0;
    if (stock < quantity) {
      throw new AppError(
        stock <= 0
          ? `${product.name} is out of stock.`
          : `Only ${stock} unit(s) of ${product.name} left in stock.`,
        409
      );
    }

    aggregated.set(key, { product, quantity });
  }

  if (aggregated.size === 0) {
    throw new AppError("Order must include at least one product.", 400);
  }

  const items: PricedOrderItem[] = [];
  for (const { product, quantity } of aggregated.values()) {
    items.push({
      productId: String(product._id),
      slug: product.slug,
      name: product.name,
      price: Number(product.price),
      quantity,
      image: product.image || "/images/channa-pellet-pouch.png",
      weight:
        product.slug === PRIMARY_PRODUCT_SLUG
          ? CHANNA_PELLET_DETAILS.weight
          : product.weight || "250g",
    });
  }

  const totals = calculateTotals(items);
  return { items, ...totals };
}

async function reserveStockMongo(items: PricedOrderItem[]): Promise<void> {
  const reserved: PricedOrderItem[] = [];
  try {
    for (const item of items) {
      const updated = await Product.findOneAndUpdate(
        { _id: item.productId, isActive: true, stock: { $gte: item.quantity } },
        { $inc: { stock: -item.quantity } },
        { new: true }
      ).lean();

      if (!updated) {
        throw new AppError(
          `${item.name} just went out of stock. Please refresh your cart and try again.`,
          409
        );
      }
      reserved.push(item);
    }
  } catch (err) {
    for (const item of reserved) {
      await Product.findByIdAndUpdate(item.productId, {
        $inc: { stock: item.quantity },
      }).catch((rollbackErr) => console.error("[store] Stock rollback failed:", rollbackErr));
    }
    throw err;
  }
}

function reserveStockMemory(items: PricedOrderItem[]): void {
  const applied: PricedOrderItem[] = [];
  try {
    for (const item of items) {
      const product = memStore.products.find((p) => String(p._id) === item.productId);
      if (!product || product.isActive === false) {
        throw new AppError(`${item.name} is no longer available.`, 409);
      }
      const stock = Number(product.stock) || 0;
      if (stock < item.quantity) {
        throw new AppError(
          `Only ${Math.max(stock, 0)} unit(s) of ${item.name} left in stock.`,
          409
        );
      }
      product.stock = stock - item.quantity;
      applied.push(item);
    }
  } catch (err) {
    for (const item of applied) {
      const product = memStore.products.find((p) => String(p._id) === item.productId);
      if (product) product.stock = (Number(product.stock) || 0) + item.quantity;
    }
    throw err;
  }
}

/** Add stock back for the given items (used on cancellation / failed orders). */
export async function releaseStock(
  items: { productId: string; quantity: number }[]
): Promise<void> {
  if (!Array.isArray(items) || items.length === 0) return;
  const mongo = await getDb();

  if (mongo) {
    for (const item of items) {
      const or: Record<string, unknown>[] = [{ slug: String(item.productId).toLowerCase() }];
      if (isObjectId(String(item.productId))) or.unshift({ _id: item.productId });
      await Product.findOneAndUpdate({ $or: or }, { $inc: { stock: item.quantity } });
    }
    return;
  }

  for (const item of items) {
    const product = memStore.products.find(
      (p) => String(p._id) === item.productId || p.slug === item.productId
    );
    if (product) product.stock = (Number(product.stock) || 0) + item.quantity;
  }
}

/* -------------------------------------------------------------------------- */
/*  Orders                                                                    */
/* -------------------------------------------------------------------------- */

function generateOrderNumber(): string {
  const time = Date.now().toString(36).toUpperCase().slice(-6);
  const rand = crypto.randomInt(1000, 10000);
  return `CP-${time}-${rand}`;
}

function sortOrdersDesc(orders: any[]): any[] {
  return [...orders].sort((a, b) =>
    String(b.createdAt || "").localeCompare(String(a.createdAt || ""))
  );
}

export interface PlaceOrderInput {
  customer: CustomerDetails;
  items: PricedOrderItem[];
  subtotal: number;
  shipping: number;
  total: number;
  paymentMethod: PaymentMethod;
  orderStatus: OrderStatus;
  userId?: string | null;
  checkoutTokenHash?: string;
}

/**
 * Atomically reserve stock and persist the order. If saving fails, the stock
 * reservation is rolled back so inventory never drifts.
 */
export async function placeOrder(input: PlaceOrderInput): Promise<any> {
  const mongo = await getDb();

  if (mongo) {
    await reserveStockMongo(input.items);
  } else {
    reserveStockMemory(input.items);
  }

  const baseOrder: Record<string, any> = {
    customer: input.customer,
    products: input.items,
    quantities: input.items.reduce((sum, item) => sum + item.quantity, 0),
    subtotal: input.subtotal,
    shipping: input.shipping,
    total: input.total,
    paymentMethod: input.paymentMethod,
    paymentStatus: "pending",
    orderStatus: input.orderStatus,
  };

  // In Mongo mode `user` is an ObjectId ref; in the dev memory store ids are
  // arbitrary strings (e.g. "user-...") and must still be linked for history.
  if (input.userId && (mongo ? isObjectId(input.userId) : true)) {
    baseOrder.user = input.userId;
  }
  if (input.checkoutTokenHash) {
    baseOrder.checkoutTokenHash = input.checkoutTokenHash;
  }

  try {
    if (mongo) {
      let lastError: unknown;
      for (let attempt = 0; attempt < 3; attempt++) {
        try {
          const created = await Order.create({
            ...baseOrder,
            orderNumber: generateOrderNumber(),
          });
          return sanitizeOrder(created);
        } catch (err: any) {
          lastError = err;
          if (err?.code === 11000) continue; // order number collision → regenerate
          throw err;
        }
      }
      throw lastError;
    }

    let orderNumber = generateOrderNumber();
    while (memStore.orders.some((o) => o.orderNumber === orderNumber)) {
      orderNumber = generateOrderNumber();
    }
    const now = new Date().toISOString();
    const order = {
      ...baseOrder,
      _id: `ord-${Date.now()}-${crypto.randomInt(1000, 9999)}`,
      orderNumber,
      createdAt: now,
      updatedAt: now,
    };
    memStore.orders.unshift(order);
    return sanitizeOrder(order);
  } catch (err) {
    await releaseStock(input.items);
    throw err;
  }
}

function findMemoryOrder(idOrNumber: string): any | null {
  const key = String(idOrNumber || "").trim();
  if (!key) return null;
  return (
    memStore.orders.find((o) => String(o._id) === key || o.orderNumber === key) || null
  );
}

export async function getOrderById(idOrNumber: string): Promise<any | null> {
  const key = String(idOrNumber || "").trim();
  if (!key) return null;

  const mongo = await getDb();
  if (mongo) {
    const or: Record<string, unknown>[] = [{ orderNumber: key }];
    if (isObjectId(key)) or.push({ _id: key });
    const order = await Order.findOne({ $or: or }).lean();
    return order ? sanitizeOrder(order) : null;
  }

  const order = findMemoryOrder(key);
  return order ? sanitizeOrder(order) : null;
}

/**
 * Fetch an order for the public success page. Order numbers alone are not
 * secret enough, so callers must prove access with either the unguessable
 * internal order id / Mongo ObjectId or the one-time checkout token.
 */
export async function getOrderForSuccess(idOrNumber: string, token?: string): Promise<any | null> {
  const key = String(idOrNumber || "").trim();
  if (!key) return null;
  const tokenHash = token ? sha256Hex(token) : null;

  const mongo = await getDb();
  if (mongo) {
    const or: Record<string, unknown>[] = [{ orderNumber: key }];
    if (isObjectId(key)) or.push({ _id: key });
    const order = (await Order.findOne({ $or: or }).select("+checkoutTokenHash").lean()) as any;
    if (!order) return null;

    if (tokenHash) {
      if (!order.checkoutTokenHash || !safeEqualHex(order.checkoutTokenHash, tokenHash)) {
        return null;
      }
    } else if (String(order._id) !== key) {
      return null;
    }
    return sanitizeOrder(order);
  }

  const order = findMemoryOrder(key);
  if (!order) return null;
  if (tokenHash) {
    if (!order.checkoutTokenHash || !safeEqualHex(order.checkoutTokenHash, tokenHash)) {
      return null;
    }
  } else if (String(order._id) !== key) {
    return null;
  }
  return sanitizeOrder(order);
}

export async function getOrderByRazorpayOrderId(razorpayOrderId: string): Promise<any | null> {
  if (!razorpayOrderId) return null;
  const mongo = await getDb();

  if (mongo) {
    const order = await Order.findOne({ razorpayOrderId }).lean();
    return order ? sanitizeOrder(order) : null;
  }

  const order = memStore.orders.find((o) => o.razorpayOrderId === razorpayOrderId) || null;
  return order ? sanitizeOrder(order) : null;
}

export async function getUserOrders(userId?: string, email?: string): Promise<any[]> {
  const cleanEmail = email?.toLowerCase().trim();
  const mongo = await getDb();

  if (mongo) {
    const or: Record<string, unknown>[] = [];
    if (isObjectId(userId)) or.push({ user: userId });
    if (cleanEmail) or.push({ "customer.email": cleanEmail });
    if (or.length === 0) return [];
    const orders = await Order.find({ $or: or }).sort({ createdAt: -1 }).lean();
    return jsonClone(orders);
  }

  const orders = memStore.orders.filter(
    (o) =>
      (userId && String(o.user) === String(userId)) ||
      (cleanEmail && String(o.customer?.email || "").toLowerCase().trim() === cleanEmail)
  );
  return sortOrdersDesc(jsonClone(orders));
}

export async function getAllOrders(): Promise<any[]> {
  const mongo = await getDb();
  if (mongo) {
    const orders = await Order.find().sort({ createdAt: -1 }).lean();
    return jsonClone(orders);
  }
  return sortOrdersDesc(jsonClone(memStore.orders));
}

export async function setRazorpayOrderId(orderId: string, razorpayOrderId: string): Promise<void> {
  const mongo = await getDb();
  if (mongo) {
    if (!isObjectId(orderId)) return;
    await Order.findByIdAndUpdate(orderId, {
      $set: { razorpayOrderId, paymentError: "" },
    });
    return;
  }
  const order = findMemoryOrder(orderId);
  if (order) {
    order.razorpayOrderId = razorpayOrderId;
    order.updatedAt = new Date().toISOString();
  }
}

export interface ConfirmPaymentResult {
  order: any;
  changed: boolean;
  cancelledAfterPayment: boolean;
}

/**
 * Mark an online payment as completed exactly once. Only the call that flips
 * paymentStatus to "completed" receives changed=true, so emails/notifications
 * are never duplicated between the verify endpoint and the webhook.
 */
export async function confirmOnlinePayment(input: {
  razorpayOrderId: string;
  razorpayPaymentId: string;
}): Promise<ConfirmPaymentResult | null> {
  const mongo = await getDb();

  if (mongo) {
    const existing = await Order.findOne({ razorpayOrderId: input.razorpayOrderId }).lean();
    if (!existing) return null;

    if (existing.paymentStatus === "completed") {
      return {
        order: sanitizeOrder(existing),
        changed: false,
        cancelledAfterPayment: existing.orderStatus === "Cancelled",
      };
    }

    const set: Record<string, any> = {
      paymentStatus: "completed",
      razorpayPaymentId: input.razorpayPaymentId || existing.razorpayPaymentId || "",
      paidAt: new Date(),
      paymentError: "",
    };
    if (existing.orderStatus === "Pending") set.orderStatus = "Confirmed";
    // A payment can occasionally succeed after the customer dismissed checkout
    // and the pending order was cancelled. Record it as paid but flag a refund
    // so the store owner can return the money.
    if (existing.orderStatus === "Cancelled" && existing.refundStatus !== "completed") {
      set.refundStatus = "pending";
    }

    const updated = await Order.findOneAndUpdate(
      { _id: existing._id, paymentStatus: { $ne: "completed" } },
      { $set: set },
      { new: true }
    ).lean();

    if (!updated) {
      const latest = await Order.findById(existing._id).lean();
      if (!latest) return null;
      return {
        order: sanitizeOrder(latest),
        changed: false,
        cancelledAfterPayment: latest.orderStatus === "Cancelled",
      };
    }

    return {
      order: sanitizeOrder(updated),
      changed: true,
      cancelledAfterPayment: updated.orderStatus === "Cancelled",
    };
  }

  const order = memStore.orders.find((o) => o.razorpayOrderId === input.razorpayOrderId);
  if (!order) return null;

  if (order.paymentStatus === "completed") {
    return {
      order: sanitizeOrder(order),
      changed: false,
      cancelledAfterPayment: order.orderStatus === "Cancelled",
    };
  }

  order.paymentStatus = "completed";
  order.razorpayPaymentId = input.razorpayPaymentId || order.razorpayPaymentId || "";
  order.paidAt = new Date().toISOString();
  order.paymentError = "";
  if (order.orderStatus === "Pending") order.orderStatus = "Confirmed";
  if (order.orderStatus === "Cancelled" && order.refundStatus !== "completed") {
    order.refundStatus = "pending";
  }
  order.updatedAt = new Date().toISOString();

  return {
    order: sanitizeOrder(order),
    changed: true,
    cancelledAfterPayment: order.orderStatus === "Cancelled",
  };
}

export async function markOnlinePaymentFailed(input: {
  razorpayOrderId: string;
  razorpayPaymentId?: string;
  reason?: string;
}): Promise<boolean> {
  const mongo = await getDb();
  const reason = String(input.reason || "Payment failed").slice(0, 300);

  if (mongo) {
    const result = await Order.updateOne(
      { razorpayOrderId: input.razorpayOrderId, paymentStatus: { $ne: "completed" } },
      {
        $set: {
          paymentStatus: "failed",
          paymentError: reason,
          ...(input.razorpayPaymentId
            ? { razorpayPaymentId: input.razorpayPaymentId }
            : {}),
        },
      }
    );
    return (result.modifiedCount || 0) > 0;
  }

  const order = memStore.orders.find((o) => o.razorpayOrderId === input.razorpayOrderId);
  if (!order || order.paymentStatus === "completed") return false;
  order.paymentStatus = "failed";
  order.paymentError = reason;
  if (input.razorpayPaymentId) order.razorpayPaymentId = input.razorpayPaymentId;
  order.updatedAt = new Date().toISOString();
  return true;
}

/** Internal helper: cancel a Pending online order after a gateway init failure. */
export async function abortPendingOrder(orderId: string, reason: string): Promise<void> {
  const mongo = await getDb();
  const safeReason = String(reason || "Payment initialisation failed").slice(0, 300);

  if (mongo) {
    const updated = await Order.findOneAndUpdate(
      { _id: orderId, orderStatus: "Pending", paymentStatus: { $ne: "completed" } },
      { $set: { orderStatus: "Cancelled", paymentStatus: "failed", paymentError: safeReason } },
      { new: true }
    ).lean();
    if (updated) await releaseStock((updated as any).products || []);
    return;
  }

  const order = findMemoryOrder(orderId);
  if (order && order.orderStatus === "Pending" && order.paymentStatus !== "completed") {
    order.orderStatus = "Cancelled";
    order.paymentStatus = "failed";
    order.paymentError = safeReason;
    order.updatedAt = new Date().toISOString();
    await releaseStock(order.products || []);
  }
}

/**
 * Customer-side cancellation of an unpaid online order (e.g. Razorpay modal
 * dismissed). Requires the one-time checkout token issued at order creation.
 */
export async function cancelPendingOnlineOrder(input: {
  orderId: string;
  token: string;
  /** When provided, only orders using this payment method can be cancelled. */
  paymentMethod?: PaymentMethod;
}): Promise<{ order: any; cancelled: boolean }> {
  const tokenHash = sha256Hex(input.token);
  const mongo = await getDb();

  if (mongo) {
    const or: Record<string, unknown>[] = [{ orderNumber: input.orderId }];
    if (isObjectId(input.orderId)) or.push({ _id: input.orderId });

    const order = await Order.findOne({ $or: or }).select("+checkoutTokenHash").lean();
    if (!order) throw new AppError("Order not found.", 404);
    if (!order.checkoutTokenHash || !safeEqualHex(order.checkoutTokenHash, tokenHash)) {
      throw new AppError("Invalid order token.", 403);
    }
    if (input.paymentMethod && order.paymentMethod !== input.paymentMethod) {
      throw new AppError("This order cannot be cancelled here.", 400);
    }
    if (order.paymentStatus === "completed") {
      throw new AppError("This order is already paid. Please contact support for help.", 409);
    }
    if (order.orderStatus === "Cancelled") {
      return { order: sanitizeOrder(order), cancelled: false };
    }
    if (order.orderStatus !== "Pending") {
      throw new AppError("This order can no longer be cancelled online.", 409);
    }

    const updated = await Order.findOneAndUpdate(
      { _id: order._id, orderStatus: "Pending", paymentStatus: { $ne: "completed" } },
      {
        $set: {
          orderStatus: "Cancelled",
          paymentStatus: "failed",
          paymentError: "Payment cancelled by customer before completion.",
        },
      },
      { new: true }
    ).lean();

    if (!updated) {
      const latest = await Order.findById(order._id).lean();
      if (latest && latest.orderStatus === "Cancelled") {
        return { order: sanitizeOrder(latest), cancelled: false };
      }
      throw new AppError("This order was just updated. Please check your orders.", 409);
    }

    await releaseStock((updated as any).products || []);
    return { order: sanitizeOrder(updated), cancelled: true };
  }

  const order = memStore.orders.find(
    (o) => o.orderNumber === input.orderId || String(o._id) === input.orderId
  );
  if (!order) throw new AppError("Order not found.", 404);
  if (!order.checkoutTokenHash || !safeEqualHex(order.checkoutTokenHash, tokenHash)) {
    throw new AppError("Invalid order token.", 403);
  }
  if (input.paymentMethod && order.paymentMethod !== input.paymentMethod) {
    throw new AppError("This order cannot be cancelled here.", 400);
  }
  if (order.paymentStatus === "completed") {
    throw new AppError("This order is already paid. Please contact support for help.", 409);
  }
  if (order.orderStatus === "Cancelled") {
    return { order: sanitizeOrder(order), cancelled: false };
  }
  if (order.orderStatus !== "Pending") {
    throw new AppError("This order can no longer be cancelled online.", 409);
  }

  order.orderStatus = "Cancelled";
  order.paymentStatus = "failed";
  order.paymentError = "Payment cancelled by customer before completion.";
  order.updatedAt = new Date().toISOString();
  await releaseStock(order.products || []);
  return { order: sanitizeOrder(order), cancelled: true };
}

export interface OrderUpdateInput {
  status?: OrderStatus;
  paymentStatus?: PaymentStatus;
  trackingNumber?: string;
  /** UPI transaction ID / UTR recorded when confirming a WhatsApp Pay order. */
  paymentReference?: string;
  /** Result of a gateway refund attempt when cancelling a paid online order. */
  refund?: { status: "completed" | "pending" | "failed"; refundId?: string };
  /** Manual refund status update (e.g. after refunding from Razorpay / UPI). */
  refundStatus?: "completed" | "pending" | "failed";
}

/**
 * Admin order update with a state machine for orderStatus, guarded payment
 * status changes, optimistic concurrency and stock restoration on cancel.
 */
export async function updateOrderByAdmin(
  orderId: string,
  update: OrderUpdateInput
): Promise<any> {
  const current = await getOrderById(orderId);
  if (!current) throw new AppError("Order not found.", 404);

  const currentStatus = current.orderStatus as OrderStatus;
  const currentPaymentStatus = current.paymentStatus as PaymentStatus;
  const isPrepaid = isPrepaidPaymentMethod(current.paymentMethod);
  const isManualUpi = current.paymentMethod === "whatsapp";
  const set: Record<string, any> = {};
  let restoreStock = false;

  if (update.trackingNumber !== undefined) {
    set.trackingNumber = update.trackingNumber;
  }

  if (update.paymentReference !== undefined) {
    set.paymentReference = update.paymentReference;
  }

  if (update.status && update.status !== currentStatus) {
    if (!canTransitionOrderStatus(currentStatus, update.status)) {
      throw new AppError(
        `Cannot change order status from ${currentStatus} to ${update.status}.`,
        400
      );
    }
    set.orderStatus = update.status;
    if (update.status === "Cancelled") {
      restoreStock = true;
      if (isPrepaid && currentPaymentStatus === "pending") {
        set.paymentStatus = "failed";
        set.paymentError = "Order cancelled by store.";
      }
      if (isPrepaid && currentPaymentStatus === "completed") {
        // Paid Razorpay / WhatsApp Pay orders must be refunded (or flagged for
        // a manual refund handled by the store owner).
        set.refundStatus = update.refund?.status || "pending";
        if (update.refund?.refundId) set.refundId = update.refund.refundId;
        if (update.refund?.status === "completed") set.refundedAt = new Date();
      }
    }
  }

  const effectiveStatus: OrderStatus = update.status || currentStatus;

  if (update.paymentStatus && update.paymentStatus !== currentPaymentStatus) {
    if (currentPaymentStatus === "completed") {
      throw new AppError("Completed payments cannot be changed manually.", 400);
    }
    if (update.paymentStatus === "completed") {
      if (effectiveStatus === "Cancelled") {
        throw new AppError("A cancelled order cannot be marked as paid.", 400);
      }
      set.paymentStatus = "completed";
      set.paidAt = new Date();
      set.paymentError = "";
      // WhatsApp Pay orders are created as "Pending" until the owner verifies
      // the UPI credit; confirming the payment also confirms the order.
      if (isManualUpi && effectiveStatus === "Pending" && !set.orderStatus) {
        set.orderStatus = "Confirmed";
      }
    } else if (update.paymentStatus === "failed") {
      set.paymentStatus = "failed";
    } else {
      // Only a failed payment can be moved back to pending manually.
      if (currentPaymentStatus !== "failed") {
        throw new AppError("Only a failed payment can be reset to pending.", 400);
      }
      set.paymentStatus = "pending";
    }
  }

  if (update.refundStatus && update.refundStatus !== current.refundStatus) {
    if (!(isPrepaid && currentPaymentStatus === "completed")) {
      throw new AppError(
        "Refunds can only be recorded for paid online or WhatsApp/UPI orders.",
        400
      );
    }
    set.refundStatus = update.refundStatus;
    if (update.refundStatus === "completed") {
      set.refundedAt = new Date();
    }
  }

  // Cash on Delivery orders are collected when delivered.
  if (
    effectiveStatus === "Delivered" &&
    current.paymentMethod === "cod" &&
    (set.paymentStatus || currentPaymentStatus) === "pending"
  ) {
    set.paymentStatus = "completed";
    set.paidAt = new Date();
    set.paymentError = "";
  }

  if (Object.keys(set).length === 0) return current;

  const mongo = await getDb();

  if (mongo) {
    if (!isObjectId(String(current._id))) throw new AppError("Order not found.", 404);
    const updated = await Order.findOneAndUpdate(
      {
        _id: current._id,
        orderStatus: currentStatus,
        paymentStatus: currentPaymentStatus,
      },
      { $set: set },
      { new: true }
    ).lean();

    if (!updated) {
      throw new AppError("This order was updated elsewhere. Please refresh and try again.", 409);
    }
    if (restoreStock) await releaseStock((current.products as any[]) || []);
    return sanitizeOrder(updated);
  }

  const order = findMemoryOrder(String(current._id));
  if (!order) throw new AppError("Order not found.", 404);
  if (order.orderStatus !== currentStatus || order.paymentStatus !== currentPaymentStatus) {
    throw new AppError("This order was updated elsewhere. Please refresh and try again.", 409);
  }

  for (const [key, value] of Object.entries(set)) {
    order[key] = value instanceof Date ? value.toISOString() : value;
  }
  order.updatedAt = new Date().toISOString();
  if (restoreStock) await releaseStock(order.products || []);
  return sanitizeOrder(order);
}

/* -------------------------------------------------------------------------- */
/*  Notifications                                                             */
/* -------------------------------------------------------------------------- */

export async function createOrderNotification(notifData: Record<string, any>): Promise<any> {
  const mongo = await getDb();

  if (mongo) {
    const created = await Notification.create(notifData);
    return jsonClone(created);
  }

  const notification = {
    ...notifData,
    _id: `notif-${Date.now()}-${crypto.randomInt(1000, 9999)}`,
    createdAt: new Date().toISOString(),
  };
  memStore.notifications.unshift(notification);
  return jsonClone(notification);
}

export async function getNotifications(limit = 50): Promise<any[]> {
  const mongo = await getDb();
  if (mongo) {
    const list = await Notification.find().sort({ createdAt: -1 }).limit(limit).lean();
    return jsonClone(list);
  }
  return jsonClone(memStore.notifications.slice(0, limit));
}

export async function getNotificationById(id: string): Promise<any | null> {
  const key = String(id || "").trim();
  if (!key) return null;
  const mongo = await getDb();

  if (mongo) {
    if (!isObjectId(key)) return null;
    const notification = await Notification.findById(key).lean();
    return notification ? jsonClone(notification) : null;
  }

  const notification = memStore.notifications.find((n) => String(n._id) === key);
  return notification ? jsonClone(notification) : null;
}

export async function markNotificationRead(id: string): Promise<boolean> {
  const mongo = await getDb();

  if (mongo) {
    if (id === "all") {
      await Notification.updateMany({ isRead: false }, { $set: { isRead: true } });
      return true;
    }
    if (!isObjectId(id)) return false;
    const updated = await Notification.findByIdAndUpdate(id, { $set: { isRead: true } }, { new: true });
    return Boolean(updated);
  }

  if (id === "all") {
    for (const notification of memStore.notifications) notification.isRead = true;
    return true;
  }
  const target = memStore.notifications.find((n) => String(n._id) === id);
  if (!target) return false;
  target.isRead = true;
  return true;
}

export async function updateNotificationEmailStatus(
  id: string,
  emailStatus: string,
  emailError: string
): Promise<void> {
  const mongo = await getDb();
  if (mongo) {
    if (!isObjectId(id)) return;
    await Notification.findByIdAndUpdate(id, { $set: { emailStatus, emailError } });
    return;
  }
  const target = memStore.notifications.find((n) => String(n._id) === id);
  if (target) {
    target.emailStatus = emailStatus;
    target.emailError = emailError;
  }
}

/* -------------------------------------------------------------------------- */
/*  Users                                                                     */
/* -------------------------------------------------------------------------- */

export async function findUserByEmail(email: string): Promise<any | null> {
  const normalized = String(email || "").toLowerCase().trim();
  if (!normalized) return null;
  const mongo = await getDb();

  if (mongo) {
    const user = await User.findOne({ email: normalized }).select("+password").lean();
    return user ? jsonClone(user) : null;
  }

  const user = memStore.users.find((u) => String(u.email).toLowerCase() === normalized);
  return user ? jsonClone(user) : null;
}

export async function getUserById(id: string): Promise<PublicUser | null> {
  const key = String(id || "").trim();
  if (!key) return null;
  const mongo = await getDb();

  if (mongo) {
    if (!isObjectId(key)) return null;
    const user = await User.findById(key).select("name email phone role createdAt").lean();
    return user ? (jsonClone(user) as unknown as PublicUser) : null;
  }

  const user = memStore.users.find((u) => String(u._id) === key);
  if (!user) return null;
  const { password: _password, ...safe } = user;
  return jsonClone(safe) as PublicUser;
}

export async function createUserAccount(userData: {
  name: string;
  email: string;
  phone?: string;
  password: string;
  role?: "user" | "admin";
}): Promise<PublicUser> {
  const normalizedEmail = userData.email.toLowerCase().trim();
  const mongo = await getDb();

  if (mongo) {
    try {
      const created = await User.create({
        ...userData,
        email: normalizedEmail,
        role: userData.role || "user",
      });
      const { password: _password, ...safe } = jsonClone(created);
      return safe as unknown as PublicUser;
    } catch (err: any) {
      if (err?.code === 11000) {
        throw new AppError("An account with this email already exists.", 409);
      }
      throw err;
    }
  }

  const newUser = {
    ...userData,
    email: normalizedEmail,
    role: userData.role || "user",
    _id: `user-${crypto.randomUUID()}`,
    createdAt: new Date().toISOString(),
  };
  memStore.users.push(newUser);
  const { password: _password, ...safe } = newUser;
  return jsonClone(safe) as unknown as PublicUser;
}

export async function getAllUsers(): Promise<PublicUser[]> {
  const mongo = await getDb();

  if (mongo) {
    const users = await User.find({}, "-password").sort({ createdAt: -1 }).lean();
    return jsonClone(users) as unknown as PublicUser[];
  }

  return memStore.users.map(({ password: _password, ...user }) => jsonClone(user)) as PublicUser[];
}

/* -------------------------------------------------------------------------- */
/*  Reviews                                                                   */
/* -------------------------------------------------------------------------- */

export async function getReviewsForProduct(productSlug: string): Promise<StoreReview[]> {
  const slug = String(productSlug || PRIMARY_PRODUCT_SLUG).trim().toLowerCase();
  const mongo = await getDb();

  if (mongo) {
    const reviews = await Review.find({ product: slug, isApproved: true })
      .sort({ createdAt: -1 })
      .limit(100)
      .lean();
    return jsonClone(reviews) as unknown as StoreReview[];
  }

  const reviews = memStore.reviews
    .filter((r) => r.product === slug && r.isApproved)
    .sort((a, b) => String(b.createdAt || "").localeCompare(String(a.createdAt || "")))
    .slice(0, 100);
  return jsonClone(reviews) as StoreReview[];
}

export function summarizeReviews(reviews: { rating: number }[]): RatingSummary {
  if (!reviews || reviews.length === 0) return { rating: 0, reviewCount: 0 };
  const sum = reviews.reduce((acc, review) => acc + (Number(review.rating) || 0), 0);
  return {
    rating: Math.round((sum / reviews.length) * 10) / 10,
    reviewCount: reviews.length,
  };
}

export async function addReview(input: {
  product: string;
  userId: string;
  userName: string;
  userEmail: string;
  rating: number;
  comment: string;
  verifiedPurchase: boolean;
  isApproved: boolean;
}): Promise<StoreReview> {
  const mongo = await getDb();
  const reviewData = {
    product: input.product.toLowerCase().trim(),
    user: String(input.userId),
    userName: input.userName,
    userEmail: input.userEmail.toLowerCase().trim(),
    rating: input.rating,
    comment: input.comment,
    verifiedPurchase: input.verifiedPurchase,
    isApproved: input.isApproved,
  };

  if (mongo) {
    try {
      const created = await Review.create(reviewData);
      return jsonClone(created) as unknown as StoreReview;
    } catch (err: any) {
      if (err?.code === 11000) {
        throw new AppError("You have already reviewed this product.", 409);
      }
      throw err;
    }
  }

  if (
    memStore.reviews.some(
      (r) => r.product === reviewData.product && String(r.user) === reviewData.user
    )
  ) {
    throw new AppError("You have already reviewed this product.", 409);
  }

  const review = {
    ...reviewData,
    _id: `rev-${Date.now()}-${crypto.randomInt(1000, 9999)}`,
    createdAt: new Date().toISOString(),
  };
  memStore.reviews.unshift(review);
  return jsonClone(review) as StoreReview;
}

/** True when the email has a Delivered order containing the given product. */
export async function hasPurchasedProduct(
  email: string,
  product: { _id: string; slug: string; name: string }
): Promise<boolean> {
  const cleanEmail = String(email || "").toLowerCase().trim();
  if (!cleanEmail) return false;

  const mongo = await getDb();
  const or: Record<string, unknown>[] = [
    { "products.slug": product.slug },
    { "products.productId": String(product._id) },
    { "products.name": product.name },
  ];

  if (mongo) {
    const found = await Order.findOne({
      "customer.email": cleanEmail,
      orderStatus: "Delivered",
      $or: or,
    })
      .select("_id")
      .lean();
    return Boolean(found);
  }

  return memStore.orders.some(
    (o) =>
      String(o.customer?.email || "").toLowerCase().trim() === cleanEmail &&
      o.orderStatus === "Delivered" &&
      (o.products || []).some(
        (p: any) =>
          p.slug === product.slug ||
          String(p.productId) === String(product._id) ||
          p.name === product.name
      )
  );
}

export async function getAllReviewsAdmin(): Promise<StoreReview[]> {
  const mongo = await getDb();
  if (mongo) {
    const reviews = await Review.find({}).sort({ isApproved: 1, createdAt: -1 }).limit(300).lean();
    return jsonClone(reviews) as unknown as StoreReview[];
  }
  return jsonClone(
    [...memStore.reviews].sort((a, b) => {
      if (a.isApproved !== b.isApproved) return a.isApproved ? 1 : -1;
      return String(b.createdAt || "").localeCompare(String(a.createdAt || ""));
    })
  ) as StoreReview[];
}

export async function updateReviewApproval(id: string, isApproved: boolean): Promise<StoreReview> {
  const mongo = await getDb();

  if (mongo) {
    if (!isObjectId(id)) throw new AppError("Review not found.", 404);
    const updated = await Review.findByIdAndUpdate(
      id,
      { $set: { isApproved } },
      { new: true }
    ).lean();
    if (!updated) throw new AppError("Review not found.", 404);
    return jsonClone(updated) as unknown as StoreReview;
  }

  const review = memStore.reviews.find((r) => String(r._id) === id);
  if (!review) throw new AppError("Review not found.", 404);
  review.isApproved = isApproved;
  return jsonClone(review) as StoreReview;
}

export async function deleteReviewById(id: string): Promise<void> {
  const mongo = await getDb();

  if (mongo) {
    if (!isObjectId(id)) throw new AppError("Review not found.", 404);
    const deleted = await Review.findByIdAndDelete(id).lean();
    if (!deleted) throw new AppError("Review not found.", 404);
    return;
  }

  const index = memStore.reviews.findIndex((r) => String(r._id) === id);
  if (index < 0) throw new AppError("Review not found.", 404);
  memStore.reviews.splice(index, 1);
}

/* -------------------------------------------------------------------------- */
/*  Newsletter                                                                */
/* -------------------------------------------------------------------------- */

export async function subscribeNewsletter(email: string): Promise<boolean> {
  const cleanEmail = String(email || "").toLowerCase().trim();
  const mongo = await getDb();

  if (mongo) {
    await Newsletter.findOneAndUpdate(
      { email: cleanEmail },
      { $set: { email: cleanEmail, isActive: true } },
      { upsert: true, new: true }
    );
    return true;
  }

  if (!memStore.newsletters.includes(cleanEmail)) {
    memStore.newsletters.push(cleanEmail);
  }
  return true;
}

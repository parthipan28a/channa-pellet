import connectToDatabase from "./mongodb";
import Product, { IProduct } from "@/models/Product";
import User, { IUser } from "@/models/User";
import Order, { IOrder } from "@/models/Order";
import Review, { IReview } from "@/models/Review";
import Newsletter from "@/models/Newsletter";
import { hashPassword } from "./auth";

// Initial seed product for CHANNA PELLET 100g
export const INITIAL_PRODUCTS = [
  {
    _id: "prod-channa-pellet-100g",
    name: "Channa Pellet",
    slug: "channa-pellet",
    tagline: "POWERFUL NUTRITION. HEALTHY CHANNA.",
    description:
      "Premium nutrition formulated for Channa fish, designed to support healthy growth, energy, and daily feeding. Manufactured with carefully selected aquatic ingredients to suit the natural feeding behavior of snakeheads and carnivorous fish.",
    price: Number(process.env.NEXT_PUBLIC_DEFAULT_PRODUCT_PRICE) || 299,
    originalPrice: 399,
    image: "/images/channa-pellet-100g.svg",
    additionalImages: [
      "/images/channa-pellet-100g.svg",
      "/images/channa-pellet-side.svg",
      "/images/channa-pellet-pellets.svg",
    ],
    weight: "100g",
    category: "Fish Food",
    targetFish: "Channa fish (All Snakehead species: Barca, Marulioides, Bleheri, Auranti, etc.)",
    stock: 150,
    specifications: [
      { key: "Package Weight", value: "100g" },
      { key: "Form", value: "Floating / Slow-sinking pellets" },
      { key: "Pellet Size", value: "Medium (Approx. 2mm - 3mm)" },
      { key: "Target Fish", value: "Channa (Snakehead) & Carnivorous Fish" },
      { key: "Shelf Life", value: "24 Months from packaging" },
      { key: "Storage", value: "Store in a cool, dry place away from direct sunlight" },
      { key: "Packaging Type", value: "Airtight moisture-lock resealable pouch" },
    ],
    feedingInstructions: [
      "Feed 1 to 2 times daily depending on fish size and water temperature.",
      "Give only what your Channa fish can consume within 2-3 minutes.",
      "Avoid overfeeding to maintain clean, clear aquarium water.",
      "Remove any uneaten food promptly to prevent water contamination.",
    ],
    benefits: [
      "Daily fish nutrition formulated specifically for predatory Channa habits",
      "Easy-to-digest pellets that help reduce tank water fouling",
      "Convenient 100g moisture-lock resealable package to preserve freshness",
      "Natural scent and texture that encourages instinctual feeding response",
      "Balanced daily maintenance for active, lively aquarium fish",
    ],
    isActive: true,
    isFeatured: true,
    rating: 4.9,
    reviewCount: 34,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
];

export const INITIAL_REVIEWS = [
  {
    _id: "rev-1",
    product: "channa-pellet",
    userName: "Rahul Sharma",
    userEmail: "rahul@example.com",
    rating: 5,
    comment:
      "My Channa Marulioides took to this food immediately on the very first feed! The pellet size is optimal and doesn't cloud the tank water at all. Highly recommended.",
    isApproved: true,
    verifiedPurchase: true,
    createdAt: new Date(Date.now() - 86400000 * 4).toISOString(),
  },
  {
    _id: "rev-2",
    product: "channa-pellet",
    userName: "Aditya Verma",
    userEmail: "aditya@example.com",
    rating: 5,
    comment:
      "Excellent 100g zip lock pouch. Pellets float just long enough for aggressive surface strikes. Very happy with the packaging and quality.",
    isApproved: true,
    verifiedPurchase: true,
    createdAt: new Date(Date.now() - 86400000 * 10).toISOString(),
  },
  {
    _id: "rev-3",
    product: "channa-pellet",
    userName: "Vikram Menon",
    userEmail: "vikram@example.com",
    rating: 4,
    comment:
      "Solid daily feed for Channa Bleheri. Fish is active and eager during feeding times. Delivered quickly.",
    isApproved: true,
    verifiedPurchase: true,
    createdAt: new Date(Date.now() - 86400000 * 18).toISOString(),
  },
];

// Fallback in-memory state
interface MemoryStore {
  products: any[];
  users: any[];
  orders: any[];
  reviews: any[];
  newsletters: string[];
}

declare global {
  // eslint-disable-next-line no-var
  var memoryStore: MemoryStore | undefined;
}

if (!global.memoryStore) {
  global.memoryStore = {
    products: [...INITIAL_PRODUCTS],
    users: [],
    orders: [],
    reviews: [...INITIAL_REVIEWS],
    newsletters: [],
  };
}

const memStore = global.memoryStore;

// Auto-seed admin user in memory if not present
async function ensureMemoryAdmin() {
  const adminEmail = (process.env.ADMIN_EMAIL || "admin@channapellet.com").toLowerCase();
  const existing = memStore.users.find((u) => u.email === adminEmail);
  if (!existing) {
    const hashedPassword = await hashPassword(
      process.env.ADMIN_PASSWORD || "Admin@ChannaPellet2026!"
    );
    memStore.users.push({
      _id: "admin-user-001",
      name: "Admin",
      email: adminEmail,
      password: hashedPassword,
      role: "admin",
      phone: "+91 98765 43210",
      createdAt: new Date().toISOString(),
    });
  }
}
ensureMemoryAdmin().catch(console.error);

// ----------------------------------------------------
// Unified Data Access Layer (MongoDB with Memory Fallback)
// ----------------------------------------------------

export async function getAllProducts(onlyActive = true) {
  const { isConnected } = await connectToDatabase();
  if (isConnected) {
    try {
      const query = onlyActive ? { isActive: true } : {};
      const prods = await Product.find(query).sort({ isFeatured: -1, createdAt: -1 }).lean();
      if (prods.length > 0) return JSON.parse(JSON.stringify(prods));
    } catch (e) {
      console.warn("MongoDB query failed, falling back to memory store:", e);
    }
  }

  return onlyActive ? memStore.products.filter((p) => p.isActive) : [...memStore.products];
}

export async function getProductBySlugOrId(idOrSlug: string) {
  const { isConnected } = await connectToDatabase();
  if (isConnected) {
    try {
      const prod = await Product.findOne({
        $or: [{ slug: idOrSlug }, { _id: idOrSlug.match(/^[0-9a-fA-F]{24}$/) ? idOrSlug : null }],
      }).lean();
      if (prod) return JSON.parse(JSON.stringify(prod));
    } catch (e) {
      console.warn("MongoDB product query fallback:", e);
    }
  }

  return (
    memStore.products.find((p) => p.slug === idOrSlug || p._id === idOrSlug) ||
    memStore.products[0] ||
    null
  );
}

export async function saveOrUpdateProduct(productData: any) {
  const { isConnected } = await connectToDatabase();
  if (isConnected) {
    try {
      if (productData._id && productData._id.match(/^[0-9a-fA-F]{24}$/)) {
        const updated = await Product.findByIdAndUpdate(productData._id, productData, {
          new: true,
        }).lean();
        return JSON.parse(JSON.stringify(updated));
      } else {
        const created = await Product.create(productData);
        return JSON.parse(JSON.stringify(created));
      }
    } catch (e) {
      console.warn("MongoDB save product fallback:", e);
    }
  }

  // Memory fallback
  const index = memStore.products.findIndex(
    (p) => p._id === productData._id || p.slug === productData.slug
  );
  if (index >= 0) {
    memStore.products[index] = {
      ...memStore.products[index],
      ...productData,
      updatedAt: new Date().toISOString(),
    };
    return memStore.products[index];
  } else {
    const newProd = {
      ...productData,
      _id: productData._id || `prod-${Date.now()}`,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    memStore.products.push(newProd);
    return newProd;
  }
}

export async function deleteProductById(id: string) {
  const { isConnected } = await connectToDatabase();
  if (isConnected) {
    try {
      await Product.findByIdAndDelete(id);
      return true;
    } catch (e) {
      console.warn("MongoDB delete fallback:", e);
    }
  }

  const idx = memStore.products.findIndex((p) => p._id === id);
  if (idx >= 0) {
    memStore.products.splice(idx, 1);
    return true;
  }
  return false;
}

export async function createNewOrder(orderData: any) {
  const orderNumber = `CP-${Date.now().toString().slice(-6)}-${Math.floor(100 + Math.random() * 900)}`;
  const finalOrder = {
    ...orderData,
    orderNumber,
    paymentStatus: orderData.paymentMethod === "cod" ? "pending" : "pending",
    orderStatus: "Confirmed",
    createdAt: new Date().toISOString(),
  };

  const { isConnected } = await connectToDatabase();
  if (isConnected) {
    try {
      const created = await Order.create(finalOrder);
      return JSON.parse(JSON.stringify(created));
    } catch (e) {
      console.warn("MongoDB create order fallback:", e);
    }
  }

  const memoryOrder = { ...finalOrder, _id: `ord-${Date.now()}` };
  memStore.orders.unshift(memoryOrder);
  return memoryOrder;
}

export async function getAllOrders() {
  const { isConnected } = await connectToDatabase();
  if (isConnected) {
    try {
      const orders = await Order.find().sort({ createdAt: -1 }).lean();
      return JSON.parse(JSON.stringify(orders));
    } catch (e) {
      console.warn("MongoDB orders fallback:", e);
    }
  }
  return [...memStore.orders];
}

export async function getOrderById(idOrNumber: string) {
  const { isConnected } = await connectToDatabase();
  if (isConnected) {
    try {
      const ord = await Order.findOne({
        $or: [
          { orderNumber: idOrNumber },
          { _id: idOrNumber.match(/^[0-9a-fA-F]{24}$/) ? idOrNumber : null },
        ],
      }).lean();
      if (ord) return JSON.parse(JSON.stringify(ord));
    } catch (e) {
      console.warn("MongoDB getOrder fallback:", e);
    }
  }

  return (
    memStore.orders.find((o) => o._id === idOrNumber || o.orderNumber === idOrNumber) || null
  );
}

export async function updateOrderStatus(orderId: string, status: string, trackingNumber?: string) {
  const { isConnected } = await connectToDatabase();
  if (isConnected) {
    try {
      const updated = await Order.findOneAndUpdate(
        {
          $or: [
            { _id: orderId.match(/^[0-9a-fA-F]{24}$/) ? orderId : null },
            { orderNumber: orderId },
          ],
        },
        { orderStatus: status, ...(trackingNumber ? { trackingNumber } : {}) },
        { new: true }
      ).lean();
      if (updated) return JSON.parse(JSON.stringify(updated));
    } catch (e) {
      console.warn("MongoDB update status fallback:", e);
    }
  }

  const ord = memStore.orders.find((o) => o._id === orderId || o.orderNumber === orderId);
  if (ord) {
    ord.orderStatus = status;
    if (trackingNumber) ord.trackingNumber = trackingNumber;
    return ord;
  }
  return null;
}

export async function findUserByEmail(email: string) {
  const normalizedEmail = email.toLowerCase().trim();
  const { isConnected } = await connectToDatabase();
  if (isConnected) {
    try {
      const user = await User.findOne({ email: normalizedEmail }).lean();
      if (user) return JSON.parse(JSON.stringify(user));
    } catch (e) {
      console.warn("MongoDB findUser fallback:", e);
    }
  }

  return memStore.users.find((u) => u.email.toLowerCase() === normalizedEmail) || null;
}

export async function createUserAccount(userData: any) {
  const normalizedEmail = userData.email.toLowerCase().trim();
  const { isConnected } = await connectToDatabase();
  if (isConnected) {
    try {
      const created = await User.create({ ...userData, email: normalizedEmail });
      return JSON.parse(JSON.stringify(created));
    } catch (e) {
      console.warn("MongoDB createUser fallback:", e);
    }
  }

  const newUser = {
    ...userData,
    _id: `user-${Date.now()}`,
    email: normalizedEmail,
    createdAt: new Date().toISOString(),
  };
  memStore.users.push(newUser);
  return newUser;
}

export async function getAllUsers() {
  const { isConnected } = await connectToDatabase();
  if (isConnected) {
    try {
      const users = await User.find({}, "-password").sort({ createdAt: -1 }).lean();
      return JSON.parse(JSON.stringify(users));
    } catch (e) {
      console.warn("MongoDB getAllUsers fallback:", e);
    }
  }

  return memStore.users.map(({ password, ...u }) => u);
}

export async function getReviewsForProduct(productSlug: string) {
  const { isConnected } = await connectToDatabase();
  if (isConnected) {
    try {
      const reviews = await Review.find({
        $or: [{ product: productSlug }, { product: "channa-pellet" }],
        isApproved: true,
      })
        .sort({ createdAt: -1 })
        .lean();
      return JSON.parse(JSON.stringify(reviews));
    } catch (e) {
      console.warn("MongoDB reviews fallback:", e);
    }
  }

  return memStore.reviews.filter(
    (r) => (r.product === productSlug || r.product === "channa-pellet") && r.isApproved
  );
}

export async function addReview(reviewData: any) {
  const { isConnected } = await connectToDatabase();
  if (isConnected) {
    try {
      const created = await Review.create(reviewData);
      return JSON.parse(JSON.stringify(created));
    } catch (e) {
      console.warn("MongoDB addReview fallback:", e);
    }
  }

  const newRev = {
    ...reviewData,
    _id: `rev-${Date.now()}`,
    isApproved: true,
    createdAt: new Date().toISOString(),
  };
  memStore.reviews.unshift(newRev);
  return newRev;
}

export async function subscribeNewsletter(email: string) {
  const cleanEmail = email.toLowerCase().trim();
  const { isConnected } = await connectToDatabase();
  if (isConnected) {
    try {
      await Newsletter.findOneAndUpdate(
        { email: cleanEmail },
        { email: cleanEmail, isActive: true },
        { upsert: true, new: true }
      );
      return true;
    } catch (e) {
      console.warn("MongoDB newsletter fallback:", e);
    }
  }

  if (!memStore.newsletters.includes(cleanEmail)) {
    memStore.newsletters.push(cleanEmail);
  }
  return true;
}

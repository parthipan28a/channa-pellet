export type UserRole = "user" | "admin";

export interface PublicUser {
  _id: string;
  name: string;
  email: string;
  phone?: string;
  role: UserRole;
  createdAt?: string | Date;
}

export interface ProductSpecification {
  key: string;
  value: string;
}

export interface StoreProduct {
  _id: string;
  name: string;
  slug: string;
  tagline?: string;
  description: string;
  price: number;
  originalPrice?: number;
  mrp?: number;
  brand?: string;
  image: string;
  additionalImages?: string[];
  weight: string;
  category: string;
  targetFish?: string;
  stock: number;
  specifications?: ProductSpecification[];
  feedingInstructions?: string[];
  benefits?: string[];
  ingredients?: string[];
  isActive: boolean;
  isFeatured?: boolean;
  rating?: number;
  reviewCount?: number;
  createdAt?: string | Date;
  updatedAt?: string | Date;
}

export interface StoreReview {
  _id: string;
  product: string;
  user?: string;
  userName: string;
  userEmail?: string;
  rating: number;
  comment: string;
  isApproved: boolean;
  verifiedPurchase: boolean;
  createdAt?: string | Date;
}

export interface StoreNotification {
  _id: string;
  type: "new_order" | "low_stock" | "system";
  orderId?: string;
  orderNumber?: string;
  title: string;
  message: string;
  customerName?: string;
  amount?: number;
  isRead: boolean;
  emailStatus: "pending" | "sent" | "failed" | "skipped_unconfigured";
  emailError?: string;
  createdAt?: string | Date;
}

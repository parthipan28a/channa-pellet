import mongoose, { Schema, Document, Model } from "mongoose";

export interface IProductSpecification {
  key: string;
  value: string;
}

export interface IProduct extends Document {
  name: string;
  slug: string;
  tagline?: string;
  description: string;
  price: number;
  originalPrice?: number;
  image: string;
  additionalImages?: string[];
  weight: string;
  category: string;
  targetFish: string;
  stock: number;
  specifications: IProductSpecification[];
  feedingInstructions: string[];
  benefits: string[];
  ingredients?: string[];
  isActive: boolean;
  isFeatured: boolean;
  /** Computed at read time from approved reviews (never stored as a static fake value). */
  rating?: number;
  /** Computed at read time from approved reviews. */
  reviewCount?: number;
  createdAt: Date;
  updatedAt: Date;
}

const ProductSpecificationSchema = new Schema<IProductSpecification>(
  {
    key: { type: String, required: true },
    value: { type: String, required: true },
  },
  { _id: false }
);

const ProductSchema = new Schema<IProduct>(
  {
    name: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    tagline: { type: String, default: "Powerful Nutrition. Healthy Channa." },
    description: { type: String, required: true },
    price: { type: Number, required: true, min: 0 },
    originalPrice: { type: Number, default: 0 },
    image: { type: String, required: true },
    additionalImages: [{ type: String }],
    weight: { type: String, default: "250g" },
    category: { type: String, default: "Fish Food" },
    targetFish: { type: String, default: "Channa fish (Snakehead)" },
    stock: { type: Number, required: true, default: 100, min: 0 },
    specifications: [ProductSpecificationSchema],
    feedingInstructions: [{ type: String }],
    benefits: [{ type: String }],
    ingredients: [{ type: String }],
    isActive: { type: Boolean, default: true },
    isFeatured: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export const Product: Model<IProduct> =
  mongoose.models.Product || mongoose.model<IProduct>("Product", ProductSchema);

export default Product;

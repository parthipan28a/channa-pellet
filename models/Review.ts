import mongoose, { Schema, Document, Model } from "mongoose";

export interface IReview extends Document {
  product: string;
  user: string;
  userName: string;
  userEmail?: string;
  rating: number;
  comment: string;
  isApproved: boolean;
  verifiedPurchase: boolean;
  createdAt: Date;
}

const ReviewSchema = new Schema<IReview>(
  {
    product: { type: String, required: true, trim: true, lowercase: true },
    user: { type: String, required: true },
    userName: { type: String, required: true, trim: true },
    userEmail: { type: String, default: "", lowercase: true, trim: true },
    rating: { type: Number, required: true, min: 1, max: 5 },
    comment: { type: String, required: true, trim: true, maxlength: 1000 },
    isApproved: { type: Boolean, default: false },
    verifiedPurchase: { type: Boolean, default: false },
  },
  { timestamps: true }
);

ReviewSchema.index({ product: 1, isApproved: 1, createdAt: -1 });
ReviewSchema.index(
  { product: 1, user: 1 },
  { unique: true, partialFilterExpression: { user: { $type: "string" } } }
);

export const Review: Model<IReview> =
  mongoose.models.Review || mongoose.model<IReview>("Review", ReviewSchema);

export default Review;

import mongoose, { Schema, Document, Model } from "mongoose";

export interface INotification extends Document {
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
  createdAt: Date;
  updatedAt: Date;
}

const NotificationSchema = new Schema<INotification>(
  {
    type: { type: String, enum: ["new_order", "low_stock", "system"], default: "new_order" },
    orderId: { type: String },
    orderNumber: { type: String },
    title: { type: String, required: true },
    message: { type: String, required: true },
    customerName: { type: String },
    amount: { type: Number },
    isRead: { type: Boolean, default: false },
    emailStatus: {
      type: String,
      enum: ["pending", "sent", "failed", "skipped_unconfigured"],
      default: "skipped_unconfigured",
    },
    emailError: { type: String, default: "" },
  },
  { timestamps: true }
);

export const Notification: Model<INotification> =
  mongoose.models.Notification ||
  mongoose.model<INotification>("Notification", NotificationSchema);

export default Notification;

import mongoose, { Schema, Document, Model } from "mongoose";
import { ORDER_STATUSES, PAYMENT_METHODS, PAYMENT_STATUSES } from "@/lib/constants";

export interface IOrderItem {
  productId: string;
  slug?: string;
  name: string;
  price: number;
  quantity: number;
  image: string;
  weight: string;
}

export interface ICustomerDetails {
  name: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  state: string;
  pincode: string;
  notes?: string;
}

export interface IOrder extends Document {
  user?: mongoose.Types.ObjectId | string | null;
  orderNumber: string;
  customer: ICustomerDetails;
  products: IOrderItem[];
  quantities: number;
  subtotal: number;
  shipping: number;
  total: number;
  paymentMethod: "cod" | "online" | "whatsapp";
  paymentStatus: "pending" | "completed" | "failed";
  razorpayOrderId?: string;
  razorpayPaymentId?: string;
  /** UPI transaction ID / UTR recorded by the admin for WhatsApp Pay orders. */
  paymentReference?: string;
  checkoutTokenHash?: string;
  paymentError?: string;
  paidAt?: Date;
  refundStatus?: "none" | "pending" | "completed" | "failed";
  refundId?: string;
  refundedAt?: Date;
  orderStatus: "Pending" | "Confirmed" | "Processing" | "Shipped" | "Delivered" | "Cancelled";
  trackingNumber?: string;
  createdAt: Date;
  updatedAt: Date;
}

const OrderItemSchema = new Schema<IOrderItem>(
  {
    productId: { type: String, required: true },
    slug: { type: String, default: "" },
    name: { type: String, required: true },
    price: { type: Number, required: true, min: 0 },
    quantity: { type: Number, required: true, min: 1, max: 50 },
    image: { type: String, required: true },
    weight: { type: String, default: "250g" },
  },
  { _id: false }
);

const CustomerDetailsSchema = new Schema<ICustomerDetails>(
  {
    name: { type: String, required: true },
    email: { type: String, required: true, lowercase: true, trim: true },
    phone: { type: String, required: true },
    address: { type: String, required: true },
    city: { type: String, required: true },
    state: { type: String, required: true },
    pincode: { type: String, required: true },
    notes: { type: String, default: "" },
  },
  { _id: false }
);

const OrderSchema = new Schema<IOrder>(
  {
    user: { type: Schema.Types.ObjectId, ref: "User", required: false, default: null },
    orderNumber: { type: String, required: true, unique: true },
    customer: { type: CustomerDetailsSchema, required: true },
    products: { type: [OrderItemSchema], required: true },
    quantities: { type: Number, required: true, min: 1 },
    subtotal: { type: Number, required: true, min: 0 },
    shipping: { type: Number, default: 0, min: 0 },
    total: { type: Number, required: true, min: 0 },
    paymentMethod: { type: String, enum: PAYMENT_METHODS, default: "cod" },
    paymentStatus: {
      type: String,
      enum: PAYMENT_STATUSES,
      default: "pending",
    },
    razorpayOrderId: { type: String, unique: true, sparse: true },
    razorpayPaymentId: { type: String, default: "" },
    paymentReference: { type: String, default: "" },
    checkoutTokenHash: { type: String, default: "", select: false },
    paymentError: { type: String, default: "" },
    paidAt: { type: Date },
    refundStatus: {
      type: String,
      enum: ["none", "pending", "completed", "failed"],
      default: "none",
    },
    refundId: { type: String, default: "" },
    refundedAt: { type: Date },
    orderStatus: {
      type: String,
      enum: ORDER_STATUSES,
      default: "Pending",
    },
    trackingNumber: { type: String, default: "" },
  },
  { timestamps: true }
);

OrderSchema.index({ user: 1, createdAt: -1 });
OrderSchema.index({ "customer.email": 1, createdAt: -1 });
OrderSchema.index({ createdAt: -1 });

export const Order: Model<IOrder> =
  mongoose.models.Order || mongoose.model<IOrder>("Order", OrderSchema);

export default Order;

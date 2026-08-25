import { Schema, model, Document, Types } from "mongoose";

export type OrderStatus =
  | "PENDING"
  | "CONFIRMED"
  | "PROCESSING"
  | "SHIPPED"
  | "DELIVERED"
  | "CANCELLED";

export const ORDER_STATUSES: OrderStatus[] = [
  "PENDING",
  "CONFIRMED",
  "PROCESSING",
  "SHIPPED",
  "DELIVERED",
  "CANCELLED",
];

export interface IOrderItem {
  product: Types.ObjectId;
  name: string;
  image: string;
  price: number;
  quantity: number;
  color?: string;
}

export interface IStatusHistoryEntry {
  status: OrderStatus;
  changedAt: Date;
  note?: string;
}

export interface IOrder extends Document {
  orderNumber: string;
  user?: Types.ObjectId;
  customer: {
    name: string;
    phone: string;
    address: string;
    city: string;
    comment?: string;
  };
  items: IOrderItem[];
  subtotal: number;
  discount: number;
  promoCode?: string;
  deliveryFee: number;
  total: number;
  deliveryMethod: "COURIER" | "PICKUP";
  paymentMethod: "CASH" | "CARD" | "ONLINE";
  status: OrderStatus;
  statusHistory: IStatusHistoryEntry[];
  createdAt: Date;
  updatedAt: Date;
}

const OrderItemSchema = new Schema<IOrderItem>(
  {
    product: { type: Schema.Types.ObjectId, ref: "Product", required: true },
    name: { type: String, required: true },
    image: { type: String, default: "" },
    price: { type: Number, required: true },
    quantity: { type: Number, required: true, min: 1 },
    color: { type: String },
  },
  { _id: false }
);

const StatusHistorySchema = new Schema<IStatusHistoryEntry>(
  {
    status: { type: String, enum: ORDER_STATUSES, required: true },
    changedAt: { type: Date, default: Date.now },
    note: { type: String },
  },
  { _id: false }
);

const OrderSchema = new Schema<IOrder>(
  {
    orderNumber: { type: String, required: true, unique: true, index: true },
    user: { type: Schema.Types.ObjectId, ref: "User", index: true },
    customer: {
      name: { type: String, required: true },
      phone: { type: String, required: true },
      address: { type: String, required: true },
      city: { type: String, required: true },
      comment: { type: String },
    },
    items: { type: [OrderItemSchema], required: true, validate: (v: unknown[]) => v.length > 0 },
    subtotal: { type: Number, required: true },
    discount: { type: Number, default: 0 },
    promoCode: { type: String },
    deliveryFee: { type: Number, default: 0 },
    total: { type: Number, required: true },
    deliveryMethod: { type: String, enum: ["COURIER", "PICKUP"], default: "COURIER" },
    paymentMethod: { type: String, enum: ["CASH", "CARD", "ONLINE"], default: "CASH" },
    status: { type: String, enum: ORDER_STATUSES, default: "PENDING", index: true },
    statusHistory: {
      type: [StatusHistorySchema],
      default: () => [{ status: "PENDING", changedAt: new Date() }],
    },
  },
  { timestamps: true }
);

OrderSchema.index({ createdAt: -1 });

export const Order = model<IOrder>("Order", OrderSchema);

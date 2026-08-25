import { Schema, model, Document, Types } from "mongoose";

export type NotificationType =
  | "NEW_ORDER"
  | "ORDER_STATUS_CHANGED"
  | "ORDER_CANCELLED"
  | "LOW_STOCK"
  | "NEW_CUSTOMER"
  | "WISHLIST_PRICE_DROP"
  | "WISHLIST_DISCOUNT"
  | "WISHLIST_BACK_IN_STOCK"
  | "SYSTEM";

export interface INotification extends Document {
  recipientType: "ADMIN" | "USER";
  recipient?: Types.ObjectId;
  type: NotificationType;
  title: string;
  message: string;
  link?: string;
  isRead: boolean;
  meta?: Record<string, unknown>;
  createdAt: Date;
}

const NotificationSchema = new Schema<INotification>(
  {
    recipientType: { type: String, enum: ["ADMIN", "USER"], required: true },
    recipient: { type: Schema.Types.ObjectId, refPath: "recipientType" },
    type: {
      type: String,
      enum: [
        "NEW_ORDER",
        "ORDER_STATUS_CHANGED",
        "ORDER_CANCELLED",
        "LOW_STOCK",
        "NEW_CUSTOMER",
        "WISHLIST_PRICE_DROP",
        "WISHLIST_DISCOUNT",
        "WISHLIST_BACK_IN_STOCK",
        "SYSTEM",
      ],
      required: true,
    },
    title: { type: String, required: true },
    message: { type: String, required: true },
    link: { type: String },
    isRead: { type: Boolean, default: false },
    meta: { type: Schema.Types.Mixed },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

NotificationSchema.index({ recipientType: 1, recipient: 1, isRead: 1, createdAt: -1 });

export const Notification = model<INotification>("Notification", NotificationSchema);

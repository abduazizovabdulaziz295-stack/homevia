import { Schema, model, Document, Types } from "mongoose";

export interface INotification extends Document {
  recipientType: "ADMIN" | "USER";
  recipient?: Types.ObjectId;
  type: "NEW_ORDER" | "ORDER_STATUS_CHANGED" | "LOW_STOCK" | "NEW_CUSTOMER" | "SYSTEM";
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
      enum: ["NEW_ORDER", "ORDER_STATUS_CHANGED", "LOW_STOCK", "NEW_CUSTOMER", "SYSTEM"],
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

NotificationSchema.index({ recipientType: 1, isRead: 1, createdAt: -1 });

export const Notification = model<INotification>("Notification", NotificationSchema);

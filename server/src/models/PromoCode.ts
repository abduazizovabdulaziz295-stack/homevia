import { Schema, model, Document, Types } from "mongoose";

export type DiscountType = "PERCENT" | "FIXED";

export interface IPromoCode extends Document {
  code: string;
  discountType: DiscountType;
  discountValue: number;
  minOrderAmount: number;
  startsAt?: Date;
  expiresAt?: Date;
  applicableCategory?: Types.ObjectId;
  newCustomersOnly: boolean;
  maxUses?: number;
  maxUsesPerCustomer: number;
  usedCount: number;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const PromoCodeSchema = new Schema<IPromoCode>(
  {
    code: { type: String, required: true, unique: true, uppercase: true, trim: true, index: true },
    discountType: { type: String, enum: ["PERCENT", "FIXED"], required: true },
    discountValue: { type: Number, required: true, min: 0 },
    minOrderAmount: { type: Number, default: 0, min: 0 },
    startsAt: { type: Date },
    expiresAt: { type: Date },
    applicableCategory: { type: Schema.Types.ObjectId, ref: "Category" },
    newCustomersOnly: { type: Boolean, default: false },
    maxUses: { type: Number, min: 0 },
    maxUsesPerCustomer: { type: Number, default: 1, min: 1 },
    usedCount: { type: Number, default: 0 },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export const PromoCode = model<IPromoCode>("PromoCode", PromoCodeSchema);

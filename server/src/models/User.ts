import { Schema, model, Document, Types } from "mongoose";

export interface IAddress {
  _id?: Types.ObjectId;
  label: string;
  city: string;
  address: string;
  isDefault: boolean;
}

export interface IUser extends Document {
  telegramId: number;
  telegramUsername?: string;
  firstName: string;
  lastName?: string;
  phone: string;
  avatar?: string;
  addresses: IAddress[];
  role: "USER";
  isActive: boolean;
  lastLoginAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const AddressSchema = new Schema<IAddress>(
  {
    label: { type: String, default: "Uy" },
    city: { type: String, required: true },
    address: { type: String, required: true },
    isDefault: { type: Boolean, default: false },
  },
  { _id: true }
);

const UserSchema = new Schema<IUser>(
  {
    telegramId: { type: Number, required: true, unique: true, index: true },
    telegramUsername: { type: String },
    firstName: { type: String, required: true, trim: true },
    lastName: { type: String, trim: true },
    phone: { type: String, required: true },
    avatar: { type: String },
    addresses: { type: [AddressSchema], default: [] },
    role: { type: String, enum: ["USER"], default: "USER" },
    isActive: { type: Boolean, default: true },
    lastLoginAt: { type: Date },
  },
  { timestamps: true }
);

UserSchema.index({ phone: 1 });
UserSchema.index({ createdAt: -1 });

export const User = model<IUser>("User", UserSchema);

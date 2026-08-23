import { Schema, model, Document } from "mongoose";

export type AdminRole = "ADMIN" | "SUPER_ADMIN";

export interface IAdmin extends Document {
  firstName: string;
  lastName?: string;
  phone: string;
  passwordHash: string;
  avatar?: string;
  role: AdminRole;
  isActive: boolean;
  lastLoginAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const AdminSchema = new Schema<IAdmin>(
  {
    firstName: { type: String, required: true, trim: true },
    lastName: { type: String, trim: true },
    phone: { type: String, required: true, unique: true },
    passwordHash: { type: String, required: true, select: false },
    avatar: { type: String },
    role: { type: String, enum: ["ADMIN", "SUPER_ADMIN"], default: "ADMIN" },
    isActive: { type: Boolean, default: true },
    lastLoginAt: { type: Date },
  },
  { timestamps: true }
);

export const Admin = model<IAdmin>("Admin", AdminSchema);

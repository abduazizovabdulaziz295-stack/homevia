import { Schema, model, Document, Types } from "mongoose";

export type AuthSessionStatus =
  | "AWAITING_TELEGRAM" // frontend created session, waiting for user to open bot deep link
  | "LOGIN_ID_SENT" // bot sent the login ID, waiting for user to type it on the site
  | "LOGIN_ID_VERIFIED" // login ID confirmed, verification code just sent
  | "VERIFIED" // 6-digit code confirmed — authentication succeeded
  | "COMPLETED" // JWT issued (profile existed or was created)
  | "EXPIRED";

export interface IAuthSession extends Document {
  sessionToken: string;
  status: AuthSessionStatus;
  chatId?: number;
  telegramSnapshot?: {
    id: number;
    username?: string;
    firstName?: string;
    lastName?: string;
  };
  loginIdHash?: string;
  loginIdExpiresAt?: Date;
  loginIdAttempts: number;
  verifiedUser?: Types.ObjectId;
  ip?: string;
  userAgent?: string;
  expiresAt: Date;
  createdAt: Date;
  updatedAt: Date;
}

const AuthSessionSchema = new Schema<IAuthSession>(
  {
    sessionToken: { type: String, required: true, unique: true, index: true },
    status: {
      type: String,
      enum: [
        "AWAITING_TELEGRAM",
        "LOGIN_ID_SENT",
        "LOGIN_ID_VERIFIED",
        "VERIFIED",
        "COMPLETED",
        "EXPIRED",
      ],
      default: "AWAITING_TELEGRAM",
    },
    chatId: { type: Number },
    telegramSnapshot: {
      id: { type: Number },
      username: { type: String },
      firstName: { type: String },
      lastName: { type: String },
    },
    loginIdHash: { type: String },
    loginIdExpiresAt: { type: Date },
    loginIdAttempts: { type: Number, default: 0 },
    verifiedUser: { type: Schema.Types.ObjectId, ref: "User" },
    ip: { type: String },
    userAgent: { type: String },
    expiresAt: { type: Date, required: true, index: { expires: 0 } },
  },
  { timestamps: true }
);

export const AuthSession = model<IAuthSession>("AuthSession", AuthSessionSchema);

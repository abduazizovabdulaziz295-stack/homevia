import { Schema, model, Document, Types } from "mongoose";

export interface IVerificationCode extends Document {
  session: Types.ObjectId;
  codeHash: string;
  expiresAt: Date;
  attempts: number;
  maxAttempts: number;
  used: boolean;
  createdAt: Date;
}

const VerificationCodeSchema = new Schema<IVerificationCode>(
  {
    session: { type: Schema.Types.ObjectId, ref: "AuthSession", required: true, index: true },
    codeHash: { type: String, required: true },
    expiresAt: { type: Date, required: true, index: { expires: 0 } },
    attempts: { type: Number, default: 0 },
    maxAttempts: { type: Number, default: 5 },
    used: { type: Boolean, default: false },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

export const VerificationCode = model<IVerificationCode>(
  "VerificationCode",
  VerificationCodeSchema
);

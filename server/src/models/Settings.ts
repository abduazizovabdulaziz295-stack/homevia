import { Schema, model, Document } from "mongoose";

export interface ISettings extends Document {
  storeName: string;
  logoUrl?: string;
  phone: string;
  email: string;
  telegram: string;
  instagram?: string;
  address: string;
  workingHours: string;
  deliveryFee: number;
  freeDeliveryThreshold: number;
  currency: string;
  mapEmbedUrl?: string;
  updatedAt: Date;
}

const SettingsSchema = new Schema<ISettings>(
  {
    storeName: { type: String, default: "HOMEVIA" },
    logoUrl: { type: String },
    phone: { type: String, default: "+998 71 200 00 00" },
    email: { type: String, default: "info@homevia.uz" },
    telegram: { type: String, default: "@homevia_uz" },
    instagram: { type: String, default: "@homevia.uz" },
    address: { type: String, default: "Toshkent sh., Chilonzor tumani" },
    workingHours: { type: String, default: "Har kuni 09:00 – 21:00" },
    deliveryFee: { type: Number, default: 30000 },
    freeDeliveryThreshold: { type: Number, default: 3000000 },
    currency: { type: String, default: "UZS" },
    mapEmbedUrl: { type: String },
  },
  { timestamps: true }
);

export const Settings = model<ISettings>("Settings", SettingsSchema);

export async function getSingletonSettings() {
  let settings = await Settings.findOne();
  if (!settings) settings = await Settings.create({});
  return settings;
}

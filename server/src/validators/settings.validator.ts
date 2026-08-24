import { z } from "zod";

export const updateSettingsSchema = z.object({
  body: z.object({
    storeName: z.string().trim().min(2).max(80).optional(),
    phone: z.string().trim().optional(),
    email: z.string().trim().email().optional(),
    telegram: z.string().trim().optional(),
    instagram: z.string().trim().optional(),
    address: z.string().trim().optional(),
    workingHours: z.string().trim().optional(),
    deliveryFee: z.coerce.number().min(0).optional(),
    freeDeliveryThreshold: z.coerce.number().min(0).optional(),
    currency: z.string().trim().optional(),
    mapEmbedUrl: z.string().trim().url().optional().or(z.literal("")),
  }),
});

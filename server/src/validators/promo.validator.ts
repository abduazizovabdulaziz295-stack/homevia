import { z } from "zod";

export const validatePromoSchema = z.object({
  body: z.object({
    code: z.string().trim().min(1),
    items: z.array(z.object({ productId: z.string().min(1), quantity: z.coerce.number().int().min(1) })).min(1),
  }),
});

const promoCodeBaseSchema = z.object({
  code: z.string().trim().min(3).max(30),
  discountType: z.enum(["PERCENT", "FIXED"]),
  discountValue: z.coerce.number().min(0),
  minOrderAmount: z.coerce.number().min(0).optional().default(0),
  startsAt: z.coerce.date().optional(),
  expiresAt: z.coerce.date().optional(),
  applicableCategory: z.string().optional(),
  newCustomersOnly: z.coerce.boolean().optional().default(false),
  maxUses: z.coerce.number().int().min(0).optional(),
  maxUsesPerCustomer: z.coerce.number().int().min(1).optional().default(1),
  isActive: z.coerce.boolean().optional().default(true),
});

function checkPercentRange(v: { discountType?: string; discountValue?: number }) {
  return v.discountType !== "PERCENT" || v.discountValue === undefined || v.discountValue <= 100;
}

export const createPromoCodeSchema = z.object({
  body: promoCodeBaseSchema.refine(checkPercentRange, {
    message: "Foizli chegirma 100 dan oshmasligi kerak",
    path: ["discountValue"],
  }),
});

export const updatePromoCodeSchema = z.object({
  body: promoCodeBaseSchema.partial().refine(checkPercentRange, {
    message: "Foizli chegirma 100 dan oshmasligi kerak",
    path: ["discountValue"],
  }),
});

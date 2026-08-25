import { z } from "zod";

export const updateProfileSchema = z.object({
  body: z.object({
    firstName: z.string().trim().min(2).max(50).optional(),
    lastName: z.string().trim().max(50).optional(),
    phone: z
      .string()
      .trim()
      .regex(/^\+?\d{9,15}$/)
      .optional(),
  }),
});

export const addAddressSchema = z.object({
  body: z.object({
    label: z.string().trim().max(50).optional().default("Uy"),
    city: z.string().trim().min(2).max(50),
    address: z.string().trim().min(3).max(200),
    isDefault: z.coerce.boolean().optional().default(false),
  }),
});

export const broadcastSchema = z.object({
  body: z.object({
    segment: z.enum(["vip", "new", "active", "inactive", "all"]),
    message: z.string().trim().min(1).max(2000),
  }),
});

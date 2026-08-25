import { z } from "zod";
import { ORDER_STATUSES } from "../models/Order";

export const createOrderSchema = z.object({
  body: z.object({
    items: z
      .array(
        z.object({
          productId: z.string().min(1),
          quantity: z.coerce.number().int().min(1).max(20),
          color: z.string().optional(),
        })
      )
      .min(1),
    customer: z.object({
      name: z.string().trim().min(2).max(100),
      phone: z
        .string()
        .trim()
        .regex(/^\+?\d{9,15}$/, "Telefon raqam noto'g'ri formatda"),
      address: z.string().trim().min(3).max(200),
      city: z.string().trim().min(2).max(50),
      comment: z.string().max(500).optional(),
    }),
    deliveryMethod: z.enum(["COURIER", "PICKUP"]).optional().default("COURIER"),
    paymentMethod: z.enum(["CASH", "CARD", "ONLINE"]).optional().default("CASH"),
    promoCode: z.string().trim().min(1).optional(),
  }),
});

export const updateOrderStatusSchema = z.object({
  body: z.object({
    status: z.enum(ORDER_STATUSES as [string, ...string[]]),
    note: z.string().max(300).optional(),
    notifyCustomer: z.coerce.boolean().optional().default(true),
  }),
});

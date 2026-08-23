import { z } from "zod";

export const verifyIdSchema = z.object({
  body: z.object({
    sessionToken: z.string().min(10),
    loginId: z.string().trim().min(4).max(10),
  }),
});

export const verifyCodeSchema = z.object({
  body: z.object({
    sessionToken: z.string().min(10),
    code: z.string().trim().length(6),
  }),
});

export const adminLoginSchema = z.object({
  body: z.object({
    phone: z.string().trim().min(5),
    password: z.string().min(6),
  }),
});

export const completeProfileSchema = z.object({
  body: z.object({
    profileTicket: z.string().min(10),
    firstName: z.string().trim().min(2).max(50),
    lastName: z.string().trim().max(50).optional(),
    phone: z
      .string()
      .trim()
      .regex(/^\+?\d{9,15}$/, "Telefon raqam noto'g'ri formatda"),
    address: z.string().trim().min(3).max(200).optional(),
    city: z.string().trim().max(50).optional(),
  }),
});

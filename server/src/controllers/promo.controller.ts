import { Request, Response } from "express";
import { catchAsync } from "../utils/catchAsync";
import { ApiError } from "../utils/ApiError";
import { sendSuccess } from "../utils/ApiResponse";
import { PromoCode } from "../models/PromoCode";
import { Product } from "../models/Product";
import { evaluatePromoCode } from "../services/promo.service";

export const validatePromo = catchAsync(async (req: Request, res: Response) => {
  const { code, items } = req.body as { code: string; items: { productId: string; quantity: number }[] };

  const productIds = items.map((i) => i.productId);
  const products = await Product.find({ _id: { $in: productIds }, isActive: true });
  const productMap = new Map(products.map((p) => [String(p._id), p]));

  const evalItems = items.map((i) => {
    const product = productMap.get(i.productId);
    if (!product) throw ApiError.badRequest("Savatdagi mahsulotlardan biri topilmadi");
    return { product, quantity: i.quantity };
  });

  const { promo, discountAmount } = await evaluatePromoCode(code, evalItems, req.user?.id);

  sendSuccess(res, {
    code: promo.code,
    discountType: promo.discountType,
    discountValue: promo.discountValue,
    discountAmount,
  });
});

// ── Admin ──────────────────────────────────────────────────────────────

export const adminListPromoCodes = catchAsync(async (_req: Request, res: Response) => {
  const promos = await PromoCode.find().populate("applicableCategory", "name slug").sort({ createdAt: -1 });
  sendSuccess(res, promos);
});

export const createPromoCode = catchAsync(async (req: Request, res: Response) => {
  const existing = await PromoCode.findOne({ code: req.body.code.toUpperCase() });
  if (existing) throw ApiError.conflict("Bu promokod allaqachon mavjud");

  const promo = await PromoCode.create(req.body);
  sendSuccess(res, promo, "Promokod yaratildi", 201);
});

export const updatePromoCode = catchAsync(async (req: Request, res: Response) => {
  const promo = await PromoCode.findById(req.params.id);
  if (!promo) throw ApiError.notFound("Promokod topilmadi");

  Object.assign(promo, req.body);
  await promo.save();

  sendSuccess(res, promo, "Promokod yangilandi");
});

export const deletePromoCode = catchAsync(async (req: Request, res: Response) => {
  const promo = await PromoCode.findById(req.params.id);
  if (!promo) throw ApiError.notFound("Promokod topilmadi");
  await promo.deleteOne();
  sendSuccess(res, null, "Promokod o'chirildi");
});

import { Types } from "mongoose";
import { PromoCode, IPromoCode } from "../models/PromoCode";
import { Order } from "../models/Order";
import { IProduct } from "../models/Product";
import { ApiError } from "../utils/ApiError";

export interface PromoEvaluationItem {
  product: Pick<IProduct, "_id" | "price" | "category">;
  quantity: number;
}

export interface PromoEvaluationResult {
  promo: IPromoCode;
  discountAmount: number;
}

/**
 * Validates a promo code against a cart snapshot and computes the discount
 * amount. Shared by the checkout "apply promo" preview endpoint and the
 * actual order-creation flow, so both always agree on the number.
 */
export async function evaluatePromoCode(
  code: string,
  items: PromoEvaluationItem[],
  userId: string | undefined
): Promise<PromoEvaluationResult> {
  const promo = await PromoCode.findOne({ code: code.trim().toUpperCase() });
  if (!promo || !promo.isActive) throw ApiError.badRequest("Promokod topilmadi");

  const now = new Date();
  if (promo.startsAt && promo.startsAt > now) throw ApiError.badRequest("Bu promokod hali faol emas");
  if (promo.expiresAt && promo.expiresAt < now) throw ApiError.badRequest("Promokodning amal qilish muddati tugagan");
  if (promo.maxUses !== undefined && promo.maxUses !== null && promo.usedCount >= promo.maxUses) {
    throw ApiError.badRequest("Promokodning ishlatilish limiti tugagan");
  }

  const subtotal = items.reduce((sum, i) => sum + i.product.price * i.quantity, 0);
  if (subtotal < promo.minOrderAmount) {
    throw ApiError.badRequest(`Minimal buyurtma summasi: ${promo.minOrderAmount.toLocaleString("uz-UZ")} UZS`);
  }

  if (userId) {
    if (promo.newCustomersOnly) {
      const priorOrders = await Order.countDocuments({ user: userId, status: { $ne: "CANCELLED" } });
      if (priorOrders > 0) throw ApiError.badRequest("Bu promokod faqat yangi mijozlar uchun");
    }

    const usedByCustomer = await Order.countDocuments({
      user: userId,
      promoCode: promo.code,
      status: { $ne: "CANCELLED" },
    });
    if (usedByCustomer >= promo.maxUsesPerCustomer) {
      throw ApiError.badRequest("Siz bu promokodni allaqachon ishlatgansiz");
    }
  }

  let eligibleSubtotal = subtotal;
  if (promo.applicableCategory) {
    eligibleSubtotal = items
      .filter((i) => String(i.product.category) === String(promo.applicableCategory))
      .reduce((sum, i) => sum + i.product.price * i.quantity, 0);
    if (eligibleSubtotal <= 0) {
      throw ApiError.badRequest("Bu promokod savatingizdagi mahsulotlarga tegishli emas");
    }
  }

  const discountAmount =
    promo.discountType === "PERCENT"
      ? Math.round((eligibleSubtotal * promo.discountValue) / 100)
      : Math.min(promo.discountValue, eligibleSubtotal);

  return { promo, discountAmount };
}

export async function incrementPromoUsage(promoId: Types.ObjectId | string) {
  await PromoCode.updateOne({ _id: promoId }, { $inc: { usedCount: 1 } });
}

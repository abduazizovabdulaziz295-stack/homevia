"use client";

import { useMutation } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { DiscountType } from "@/types";

export interface ValidatePromoResult {
  code: string;
  discountType: DiscountType;
  discountValue: number;
  discountAmount: number;
}

export function useValidatePromo() {
  return useMutation({
    mutationFn: (payload: { code: string; items: { productId: string; quantity: number }[] }) =>
      api.post<ValidatePromoResult>("/promo/validate", payload),
  });
}

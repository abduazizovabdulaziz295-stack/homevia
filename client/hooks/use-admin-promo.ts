"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { PromoCode } from "@/types";

export function useAdminPromoCodes() {
  return useQuery({
    queryKey: ["admin", "promo"],
    queryFn: async () => {
      const res = await api.get<PromoCode[]>("/promo/admin/all");
      return res.data;
    },
  });
}

export interface PromoCodeFormValues {
  code: string;
  discountType: "PERCENT" | "FIXED";
  discountValue: number;
  minOrderAmount?: number;
  startsAt?: string;
  expiresAt?: string;
  applicableCategory?: string;
  newCustomersOnly?: boolean;
  maxUses?: number;
  maxUsesPerCustomer?: number;
  isActive?: boolean;
}

export function useCreatePromoCode() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: PromoCodeFormValues) => api.post<PromoCode>("/promo/admin", payload),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["admin", "promo"] }),
  });
}

export function useUpdatePromoCode() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, ...payload }: PromoCodeFormValues & { id: string }) =>
      api.put<PromoCode>(`/promo/admin/${id}`, payload),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["admin", "promo"] }),
  });
}

export function useDeletePromoCode() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => api.delete(`/promo/admin/${id}`),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["admin", "promo"] }),
  });
}

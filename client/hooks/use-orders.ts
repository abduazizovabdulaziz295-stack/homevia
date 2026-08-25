"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { Order } from "@/types";

const FINAL_STATUSES: Order["status"][] = ["DELIVERED", "CANCELLED"];

export function useMyOrders() {
  return useQuery({
    queryKey: ["orders", "my"],
    queryFn: async () => {
      const res = await api.get<Order[]>("/orders/my");
      return res.data;
    },
    refetchInterval: (query) =>
      query.state.data?.some((o) => !FINAL_STATUSES.includes(o.status)) ? 15_000 : false,
  });
}

export function useMyOrder(id: string | undefined) {
  return useQuery({
    queryKey: ["orders", "my", id],
    queryFn: async () => {
      const res = await api.get<Order>(`/orders/my/${id}`);
      return res.data;
    },
    enabled: !!id,
    // Poll while the order is still active so an admin's status change
    // (e.g. PENDING -> CONFIRMED) shows up here without a manual refresh.
    refetchInterval: (query) => (query.state.data && FINAL_STATUSES.includes(query.state.data.status) ? false : 10_000),
  });
}

export interface CreateOrderPayload {
  items: { productId: string; quantity: number; color?: string }[];
  customer: { name: string; phone: string; address: string; city: string; comment?: string };
  deliveryMethod: "COURIER" | "PICKUP";
  paymentMethod: "CASH" | "CARD" | "ONLINE";
  promoCode?: string;
}

export function useCreateOrder() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: CreateOrderPayload) => api.post<Order>("/orders", payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["orders"] });
    },
  });
}

export function useCancelMyOrder() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => api.put<Order>(`/orders/my/${id}/cancel`),
    onSuccess: (_res, id) => {
      queryClient.invalidateQueries({ queryKey: ["orders", "my"] });
      queryClient.invalidateQueries({ queryKey: ["orders", "my", id] });
    },
  });
}

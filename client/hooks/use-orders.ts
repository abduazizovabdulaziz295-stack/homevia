"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { Order } from "@/types";

export function useMyOrders() {
  return useQuery({
    queryKey: ["orders", "my"],
    queryFn: async () => {
      const res = await api.get<Order[]>("/orders/my");
      return res.data;
    },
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
  });
}

export interface CreateOrderPayload {
  items: { productId: string; quantity: number; color?: string }[];
  customer: { name: string; phone: string; address: string; city: string; comment?: string };
  deliveryMethod: "COURIER" | "PICKUP";
  paymentMethod: "CASH" | "CARD" | "ONLINE";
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

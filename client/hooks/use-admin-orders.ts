"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { Order, OrderStatus } from "@/types";

export interface AdminOrderFilters {
  page?: number;
  limit?: number;
  status?: OrderStatus;
  search?: string;
  from?: string;
  to?: string;
}

function toQuery(filters: object) {
  const params = new URLSearchParams();
  Object.entries(filters as Record<string, unknown>).forEach(([k, v]) => {
    if (v !== undefined && v !== null && v !== "") params.set(k, String(v));
  });
  return params.toString();
}

export function useAdminOrders(filters: AdminOrderFilters = {}) {
  const qs = toQuery(filters);
  return useQuery({
    queryKey: ["admin", "orders", filters],
    queryFn: async () => {
      const res = await api.get<Order[]>(`/orders/admin/all${qs ? `?${qs}` : ""}`);
      return { items: res.data, meta: res.meta };
    },
  });
}

export function useAdminOrder(id: string | undefined) {
  return useQuery({
    queryKey: ["admin", "orders", id],
    queryFn: async () => {
      const res = await api.get<Order>(`/orders/admin/${id}`);
      return res.data;
    },
    enabled: !!id,
  });
}

export function useUpdateOrderStatus() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, status, note, notifyCustomer }: { id: string; status: OrderStatus; note?: string; notifyCustomer?: boolean }) =>
      api.put<Order>(`/orders/admin/${id}/status`, { status, note, notifyCustomer }),
    onSuccess: (_res, variables) => {
      queryClient.invalidateQueries({ queryKey: ["admin", "orders"] });
      queryClient.invalidateQueries({ queryKey: ["admin", "orders", variables.id] });
    },
  });
}

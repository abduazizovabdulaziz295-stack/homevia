"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { CustomerSegment, Order, User } from "@/types";

export interface AdminCustomer extends User {
  totalSpent: number;
  ordersCount: number;
  lastOrderDate: string | null;
  segments: CustomerSegment[];
}

export function useAdminCustomers(
  filters: { page?: number; limit?: number; search?: string; segment?: CustomerSegment | "all" } = {}
) {
  const params = new URLSearchParams();
  Object.entries(filters).forEach(([k, v]) => v && v !== "all" && params.set(k, String(v)));
  const qs = params.toString();

  return useQuery({
    queryKey: ["admin", "customers", filters],
    queryFn: async () => {
      const res = await api.get<AdminCustomer[]>(`/users/admin/all${qs ? `?${qs}` : ""}`);
      return { items: res.data, meta: res.meta };
    },
  });
}

export function useBroadcastToSegment() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: { segment: CustomerSegment | "all"; message: string }) =>
      api.post<{ sentCount: number }>("/users/admin/broadcast", payload),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["admin", "customers"] }),
  });
}

export function useAdminCustomer(id: string | undefined) {
  return useQuery({
    queryKey: ["admin", "customers", id],
    queryFn: async () => {
      const res = await api.get<{ user: User; orders: Order[] }>(`/users/admin/${id}`);
      return res.data;
    },
    enabled: !!id,
  });
}

"use client";

import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { Order, User } from "@/types";

export interface AdminCustomer extends User {
  totalSpent: number;
  ordersCount: number;
}

export function useAdminCustomers(filters: { page?: number; limit?: number; search?: string } = {}) {
  const params = new URLSearchParams();
  Object.entries(filters).forEach(([k, v]) => v && params.set(k, String(v)));
  const qs = params.toString();

  return useQuery({
    queryKey: ["admin", "customers", filters],
    queryFn: async () => {
      const res = await api.get<AdminCustomer[]>(`/users/admin/all${qs ? `?${qs}` : ""}`);
      return { items: res.data, meta: res.meta };
    },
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

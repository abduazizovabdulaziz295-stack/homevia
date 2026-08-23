"use client";

import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";

export type RangeKey = "today" | "7d" | "30d" | "3m" | "1y";

export interface DashboardData {
  totals: {
    totalSales: number;
    totalOrders: number;
    totalCustomers: number;
    totalProducts: number;
    pendingOrders: number;
    completedOrders: number;
    cancelledOrders: number;
    lowStockProducts: number;
    newCustomers: number;
  };
  charts: {
    revenue: { date: string; value: number }[];
    orders: { date: string; value: number }[];
  };
  range: string;
}

export function useAdminDashboard(range: RangeKey) {
  return useQuery({
    queryKey: ["admin", "analytics", "dashboard", range],
    queryFn: async () => {
      const res = await api.get<DashboardData>(`/analytics/dashboard?range=${range}`);
      return res.data;
    },
  });
}

export interface BestProduct {
  _id: string;
  name: string;
  image: string;
  unitsSold: number;
  revenue: number;
}

export function useBestProducts(range: RangeKey) {
  return useQuery({
    queryKey: ["admin", "analytics", "best-products", range],
    queryFn: async () => {
      const res = await api.get<BestProduct[]>(`/analytics/best-products?range=${range}`);
      return res.data;
    },
  });
}

export interface BestCategory {
  _id: string;
  name: string;
  revenue: number;
  unitsSold: number;
}

export function useBestCategories(range: RangeKey) {
  return useQuery({
    queryKey: ["admin", "analytics", "best-categories", range],
    queryFn: async () => {
      const res = await api.get<BestCategory[]>(`/analytics/best-categories?range=${range}`);
      return res.data;
    },
  });
}

export interface BestCustomer {
  _id: string;
  totalSpent: number;
  orders: number;
  user: { firstName: string; lastName?: string; phone: string; telegramUsername?: string };
}

export function useBestCustomers(range: RangeKey) {
  return useQuery({
    queryKey: ["admin", "analytics", "best-customers", range],
    queryFn: async () => {
      const res = await api.get<BestCustomer[]>(`/analytics/best-customers?range=${range}`);
      return res.data;
    },
  });
}

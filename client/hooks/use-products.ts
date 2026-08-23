"use client";

import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { Product } from "@/types";

export interface ProductFilters {
  page?: number;
  limit?: number;
  category?: string;
  brand?: string;
  minPrice?: number;
  maxPrice?: number;
  minRating?: number;
  inStock?: boolean;
  discount?: boolean;
  search?: string;
  sort?: "popular" | "newest" | "price_asc" | "price_desc" | "rating";
  featured?: boolean;
  popular?: boolean;
}

function toQueryString(filters: ProductFilters): string {
  const params = new URLSearchParams();
  Object.entries(filters).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== "") params.set(key, String(value));
  });
  return params.toString();
}

export function useProducts(filters: ProductFilters = {}) {
  const qs = toQueryString(filters);
  return useQuery({
    queryKey: ["products", filters],
    queryFn: async () => {
      const res = await api.get<Product[]>(`/products${qs ? `?${qs}` : ""}`);
      return { items: res.data, meta: res.meta };
    },
  });
}

export function useProduct(slug: string | undefined) {
  return useQuery({
    queryKey: ["product", slug],
    queryFn: async () => {
      const res = await api.get<Product>(`/products/${slug}`);
      return res.data;
    },
    enabled: !!slug,
  });
}

export function useRelatedProducts(slug: string | undefined) {
  return useQuery({
    queryKey: ["product", slug, "related"],
    queryFn: async () => {
      const res = await api.get<Product[]>(`/products/${slug}/related`);
      return res.data;
    },
    enabled: !!slug,
  });
}

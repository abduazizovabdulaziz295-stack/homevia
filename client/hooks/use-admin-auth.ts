"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api, ApiClientError } from "@/lib/api";
import { Admin } from "@/types";

export function useAdminMe() {
  return useQuery({
    queryKey: ["admin", "me"],
    queryFn: async () => {
      try {
        const res = await api.get<Admin>("/auth/admin/me");
        return res.data;
      } catch (err) {
        if (err instanceof ApiClientError && err.status === 401) return null;
        throw err;
      }
    },
    staleTime: 5 * 60 * 1000,
    retry: false,
  });
}

export function useAdminLogin() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: { phone: string; password: string }) =>
      api.post<{ token: string; admin: Admin }>("/auth/admin/login", payload),
    onSuccess: (res) => {
      queryClient.setQueryData(["admin", "me"], res.data.admin);
    },
  });
}

export function useAdminLogout() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: () => api.post("/auth/admin/logout"),
    onSuccess: () => {
      queryClient.setQueryData(["admin", "me"], null);
      queryClient.invalidateQueries({ queryKey: ["admin"] });
    },
  });
}

"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { StoreSettings, Admin } from "@/types";

export function useAdminSettings() {
  return useQuery({
    queryKey: ["settings"],
    queryFn: async () => {
      const res = await api.get<StoreSettings>("/settings");
      return res.data;
    },
  });
}

export function useUpdateSettings() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: Partial<StoreSettings>) => api.put<StoreSettings>("/settings", payload),
    onSuccess: (res) => {
      queryClient.setQueryData(["settings"], res.data);
    },
  });
}

export function useAdminsList() {
  return useQuery({
    queryKey: ["admin", "admins"],
    queryFn: async () => {
      const res = await api.get<Admin[]>("/settings/admins");
      return res.data;
    },
  });
}

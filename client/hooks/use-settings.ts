"use client";

import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { StoreSettings } from "@/types";

export function useStoreSettings() {
  return useQuery({
    queryKey: ["settings"],
    queryFn: async () => {
      const res = await api.get<StoreSettings>("/settings");
      return res.data;
    },
    staleTime: 10 * 60 * 1000,
  });
}

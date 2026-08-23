"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { api, ApiClientError } from "@/lib/api";
import { Wishlist } from "@/types";
import { useIsAuthenticated } from "./use-auth";
import { useUIStore } from "@/store/ui-store";

export function useWishlist() {
  const { isAuthenticated } = useIsAuthenticated();
  return useQuery({
    queryKey: ["wishlist"],
    queryFn: async () => {
      const res = await api.get<Wishlist>("/wishlist");
      return res.data;
    },
    enabled: isAuthenticated,
  });
}

export function useIsWishlisted(productId: string) {
  const { data } = useWishlist();
  return !!data?.products.some((p) => p._id === productId);
}

export function useToggleWishlist() {
  const queryClient = useQueryClient();
  const { isAuthenticated } = useIsAuthenticated();
  const setLoginOpen = useUIStore((s) => s.setLoginOpen);

  return useMutation({
    mutationFn: async ({ productId, isWishlisted }: { productId: string; isWishlisted: boolean }) => {
      if (!isAuthenticated) {
        setLoginOpen(true);
        throw new ApiClientError(401, "Iltimos, avval tizimga kiring");
      }
      if (isWishlisted) {
        return api.delete<Wishlist>(`/wishlist/${productId}`);
      }
      return api.post<Wishlist>("/wishlist", { productId });
    },
    onSuccess: (_res, variables) => {
      queryClient.invalidateQueries({ queryKey: ["wishlist"] });
      toast.success(variables.isWishlisted ? "Sevimlilardan olib tashlandi" : "Sevimlilarga qo'shildi");
    },
    onError: (err) => {
      if (err instanceof ApiClientError && err.status === 401) return;
      toast.error("Xatolik yuz berdi");
    },
  });
}

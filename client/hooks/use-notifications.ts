"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { AppNotification } from "@/types/notification";
import { useIsAuthenticated } from "./use-auth";

export function useMyNotifications() {
  const { isAuthenticated } = useIsAuthenticated();
  return useQuery({
    queryKey: ["notifications", "my"],
    queryFn: async () => {
      const res = await api.get<AppNotification[]>("/notifications/my");
      return { items: res.data, unreadCount: (res.meta as { unreadCount: number } | undefined)?.unreadCount ?? 0 };
    },
    enabled: isAuthenticated,
    refetchInterval: 30_000,
  });
}

export function useMarkNotificationRead() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => api.put(`/notifications/my/${id}/read`),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["notifications", "my"] }),
  });
}

export function useMarkAllNotificationsRead() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: () => api.put("/notifications/my/read-all"),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["notifications", "my"] }),
  });
}

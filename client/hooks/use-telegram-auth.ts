"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { User } from "@/types";

export interface StartAuthResponse {
  sessionToken: string;
  telegramDeepLink: string | null;
  expiresAt: string;
}

export function useStartAuth() {
  return useMutation({
    mutationFn: () => api.post<StartAuthResponse>("/auth/start"),
  });
}

export function useSessionStatus(sessionToken: string | null, enabled: boolean) {
  return useQuery({
    queryKey: ["auth-session-status", sessionToken],
    queryFn: async () => {
      const res = await api.get<{ status: string }>(`/auth/session/${sessionToken}/status`);
      return res.data;
    },
    enabled: enabled && !!sessionToken,
    refetchInterval: 2500,
    staleTime: 0,
  });
}

export function useVerifyLoginId() {
  return useMutation({
    mutationFn: (payload: { sessionToken: string; loginId: string }) =>
      api.post<{ status: string }>("/auth/verify-id", payload),
  });
}

interface VerifyCodeResult {
  isNewUser: boolean;
  token?: string;
  user?: User;
  profileTicket?: string;
}

export function useVerifyCode() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: { sessionToken: string; code: string }) =>
      api.post<VerifyCodeResult>("/auth/verify-code", payload),
    onSuccess: (res) => {
      if (!res.data.isNewUser && res.data.user) {
        queryClient.setQueryData(["auth", "me"], res.data.user);
      }
    },
  });
}

export interface CompleteProfilePayload {
  profileTicket: string;
  firstName: string;
  lastName?: string;
  phone: string;
  address?: string;
  city?: string;
}

export function useCompleteProfile() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: CompleteProfilePayload) =>
      api.post<{ token: string; user: User }>("/auth/complete-profile", payload),
    onSuccess: (res) => {
      queryClient.setQueryData(["auth", "me"], res.data.user);
    },
  });
}

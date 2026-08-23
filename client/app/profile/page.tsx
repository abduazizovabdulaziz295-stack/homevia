"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Loader2, Send } from "lucide-react";
import { useIsAuthenticated } from "@/hooks/use-auth";
import { api, ApiClientError } from "@/lib/api";
import { User } from "@/types";
import { formatDate } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const schema = z.object({
  firstName: z.string().trim().min(2, "Kamida 2 ta belgi"),
  lastName: z.string().trim().optional(),
  phone: z.string().trim().regex(/^\+?\d{9,15}$/, "Telefon raqam noto'g'ri"),
});
type FormValues = z.infer<typeof schema>;

export default function ProfilePage() {
  const { user } = useIsAuthenticated();
  const queryClient = useQueryClient();

  const form = useForm<FormValues>({
    resolver: zodResolver(schema),
    values: user ? { firstName: user.firstName, lastName: user.lastName ?? "", phone: user.phone } : undefined,
  });

  const updateProfile = useMutation({
    mutationFn: (values: FormValues) => api.put<User>("/users/me", values),
    onSuccess: (res) => {
      queryClient.setQueryData(["auth", "me"], res.data);
      toast.success("Profil yangilandi");
    },
    onError: (err) => toast.error(err instanceof ApiClientError ? err.message : "Xatolik yuz berdi"),
  });

  if (!user) return null;

  return (
    <div className="flex flex-col gap-6">
      <Card>
        <CardHeader>
          <CardTitle>Shaxsiy ma&apos;lumotlar</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={form.handleSubmit((v) => updateProfile.mutate(v))} className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label>Ism</Label>
              <Input {...form.register("firstName")} />
              {form.formState.errors.firstName && <p className="text-xs text-destructive">{form.formState.errors.firstName.message}</p>}
            </div>
            <div className="space-y-1.5">
              <Label>Familiya</Label>
              <Input {...form.register("lastName")} />
            </div>
            <div className="space-y-1.5">
              <Label>Telefon raqam</Label>
              <Input {...form.register("phone")} />
              {form.formState.errors.phone && <p className="text-xs text-destructive">{form.formState.errors.phone.message}</p>}
            </div>
            <div className="space-y-1.5">
              <Label>Telegram</Label>
              <Input disabled value={user.telegramUsername ? `@${user.telegramUsername}` : "—"} />
            </div>
            <div className="sm:col-span-2">
              <Button type="submit" disabled={updateProfile.isPending}>
                {updateProfile.isPending && <Loader2 className="h-4 w-4 animate-spin" />}
                Saqlash
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Hisob ma&apos;lumotlari</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col gap-3 text-sm">
          <InfoRow icon={Send} label="Telegram orqali bog'langan" value={user.telegramUsername ? `@${user.telegramUsername}` : "Ulanmagan"} />
          <InfoRow label="Ro'yxatdan o'tgan sana" value={formatDate(user.createdAt)} />
        </CardContent>
      </Card>
    </div>
  );
}

function InfoRow({ icon: Icon, label, value }: { icon?: React.ElementType; label: string; value: string }) {
  return (
    <div className="flex items-center justify-between border-b border-border pb-3 last:border-0 last:pb-0">
      <span className="flex items-center gap-2 text-muted-foreground">
        {Icon && <Icon className="h-4 w-4" />} {label}
      </span>
      <span className="font-medium">{value}</span>
    </div>
  );
}

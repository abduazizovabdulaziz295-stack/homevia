"use client";

import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { Loader2, ShieldCheck } from "lucide-react";
import { useAdminSettings, useUpdateSettings, useAdminsList } from "@/hooks/use-admin-settings";
import { useAdminMe } from "@/hooks/use-admin-auth";
import { StoreSettings } from "@/types";
import { ApiClientError } from "@/lib/api";
import { formatDate, getInitials } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";

export default function AdminSettingsPage() {
  const { data: settings, isLoading } = useAdminSettings();
  const { data: admin } = useAdminMe();
  const updateSettings = useUpdateSettings();
  const isSuperAdmin = admin?.role === "SUPER_ADMIN";
  const { data: admins } = useAdminsList();

  const form = useForm<StoreSettings>({ values: settings });

  async function onSubmit(values: StoreSettings) {
    try {
      await updateSettings.mutateAsync(values);
      toast.success("Sozlamalar saqlandi");
    } catch (err) {
      toast.error(err instanceof ApiClientError ? err.message : "Xatolik yuz berdi");
    }
  }

  if (isLoading || !settings) {
    return <Skeleton className="h-96 rounded-2xl" />;
  }

  return (
    <div className="flex flex-col gap-6">
      <Card>
        <CardHeader>
          <CardTitle>Do&apos;kon sozlamalari</CardTitle>
          <CardDescription>
            {isSuperAdmin ? "Sayt bo'ylab ko'rinadigan asosiy ma'lumotlar" : "Faqat SUPER_ADMIN sozlamalarni o'zgartira oladi"}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <fieldset disabled={!isSuperAdmin || updateSettings.isPending} className="contents">
            <form onSubmit={form.handleSubmit(onSubmit)} className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label>Do&apos;kon nomi</Label>
                <Input {...form.register("storeName")} />
              </div>
              <div className="space-y-1.5">
                <Label>Telefon</Label>
                <Input {...form.register("phone")} />
              </div>
              <div className="space-y-1.5">
                <Label>Email</Label>
                <Input type="email" {...form.register("email")} />
              </div>
              <div className="space-y-1.5">
                <Label>Telegram</Label>
                <Input {...form.register("telegram")} />
              </div>
              <div className="space-y-1.5">
                <Label>Instagram</Label>
                <Input {...form.register("instagram")} />
              </div>
              <div className="space-y-1.5 sm:col-span-2">
                <Label>Manzil</Label>
                <Input {...form.register("address")} />
              </div>
              <div className="space-y-1.5 sm:col-span-2">
                <Label>Google Maps embed havolasi (ixtiyoriy)</Label>
                <Input
                  placeholder="https://maps.google.com/maps?...&output=embed"
                  {...form.register("mapEmbedUrl")}
                />
                <p className="text-xs text-muted-foreground">
                  Bo&apos;sh qoldirilsa, yuqoridagi manzil bo&apos;yicha avtomatik xarita ko&apos;rsatiladi.
                </p>
              </div>
              <div className="space-y-1.5">
                <Label>Ish vaqti</Label>
                <Input {...form.register("workingHours")} />
              </div>
              <div className="space-y-1.5">
                <Label>Valyuta</Label>
                <Input {...form.register("currency")} />
              </div>
              <div className="space-y-1.5">
                <Label>Yetkazib berish narxi (UZS)</Label>
                <Input type="number" {...form.register("deliveryFee", { valueAsNumber: true })} />
              </div>
              <div className="space-y-1.5">
                <Label>Bepul yetkazish chegarasi (UZS)</Label>
                <Input type="number" {...form.register("freeDeliveryThreshold", { valueAsNumber: true })} />
              </div>
              {isSuperAdmin && (
                <div className="sm:col-span-2">
                  <Button type="submit" disabled={updateSettings.isPending}>
                    {updateSettings.isPending && <Loader2 className="h-4 w-4 animate-spin" />}
                    Saqlash
                  </Button>
                </div>
              )}
            </form>
          </fieldset>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Admin profilim</CardTitle>
        </CardHeader>
        <CardContent className="flex items-center gap-4">
          <Avatar className="h-12 w-12">
            <AvatarFallback>{getInitials(admin?.firstName, admin?.lastName)}</AvatarFallback>
          </Avatar>
          <div>
            <p className="font-medium">{admin?.firstName} {admin?.lastName}</p>
            <p className="text-sm text-muted-foreground">{admin?.phone}</p>
          </div>
          <Badge variant="accent" className="ml-auto">
            <ShieldCheck className="mr-1 h-3 w-3" /> {admin?.role}
          </Badge>
        </CardContent>
      </Card>

      {isSuperAdmin && (
        <Card>
          <CardHeader>
            <CardTitle>Adminlar ro&apos;yxati</CardTitle>
            <CardDescription>Boshqaruv paneliga kirish huquqiga ega xodimlar</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col divide-y divide-border">
            {admins?.map((a) => (
              <div key={a._id} className="flex items-center gap-3 py-3 first:pt-0 last:pb-0">
                <Avatar className="h-9 w-9">
                  <AvatarFallback className="text-xs">{getInitials(a.firstName, a.lastName)}</AvatarFallback>
                </Avatar>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium">{a.firstName} {a.lastName}</p>
                  <p className="text-xs text-muted-foreground">{a.phone} · {formatDate(a.createdAt)}</p>
                </div>
                <Badge variant={a.role === "SUPER_ADMIN" ? "default" : "secondary"}>{a.role}</Badge>
              </div>
            ))}
          </CardContent>
        </Card>
      )}
    </div>
  );
}

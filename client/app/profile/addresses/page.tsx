"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Loader2, MapPin, Plus, Trash2 } from "lucide-react";
import { useIsAuthenticated } from "@/hooks/use-auth";
import { api, ApiClientError } from "@/lib/api";
import { User } from "@/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { EmptyState } from "@/components/shared/empty-state";

const schema = z.object({
  label: z.string().trim().min(1).default("Uy"),
  city: z.string().trim().min(2, "Shaharni kiriting"),
  address: z.string().trim().min(3, "Manzilni kiriting"),
  isDefault: z.boolean().default(false),
});
type FormValues = z.infer<typeof schema>;

export default function AddressesPage() {
  const { user } = useIsAuthenticated();
  const queryClient = useQueryClient();

  const form = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { label: "Uy", city: "", address: "", isDefault: false },
  });

  const addAddress = useMutation({
    mutationFn: (values: FormValues) => api.post<User>("/users/me/addresses", values),
    onSuccess: (res) => {
      queryClient.setQueryData(["auth", "me"], res.data);
      form.reset({ label: "Uy", city: "", address: "", isDefault: false });
      toast.success("Manzil qo'shildi");
    },
    onError: (err) => toast.error(err instanceof ApiClientError ? err.message : "Xatolik yuz berdi"),
  });

  const removeAddress = useMutation({
    mutationFn: (addressId: string) => api.delete<User>(`/users/me/addresses/${addressId}`),
    onSuccess: (res) => {
      queryClient.setQueryData(["auth", "me"], res.data);
      toast.success("Manzil o'chirildi");
    },
  });

  if (!user) return null;

  return (
    <div className="flex flex-col gap-6">
      <Card>
        <CardHeader>
          <CardTitle>Manzillarim</CardTitle>
        </CardHeader>
        <CardContent>
          {user.addresses.length === 0 ? (
            <EmptyState icon={MapPin} title="Hali manzil qo'shilmagan" />
          ) : (
            <div className="flex flex-col gap-3">
              {user.addresses.map((addr) => (
                <div key={addr._id} className="flex items-center justify-between gap-3 rounded-xl border border-border p-4">
                  <div>
                    <p className="text-sm font-medium">
                      {addr.label} {addr.isDefault && <span className="ml-1 text-xs text-primary">(Asosiy)</span>}
                    </p>
                    <p className="text-sm text-muted-foreground">{addr.city}, {addr.address}</p>
                  </div>
                  <button
                    onClick={() => addr._id && removeAddress.mutate(addr._id)}
                    className="text-muted-foreground hover:text-destructive"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Yangi manzil qo&apos;shish</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={form.handleSubmit((v) => addAddress.mutate(v))} className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label>Nomi</Label>
              <Input {...form.register("label")} placeholder="Uy, Ish..." />
            </div>
            <div className="space-y-1.5">
              <Label>Shahar</Label>
              <Input {...form.register("city")} />
              {form.formState.errors.city && <p className="text-xs text-destructive">{form.formState.errors.city.message}</p>}
            </div>
            <div className="sm:col-span-2 space-y-1.5">
              <Label>Manzil</Label>
              <Input {...form.register("address")} />
              {form.formState.errors.address && <p className="text-xs text-destructive">{form.formState.errors.address.message}</p>}
            </div>
            <label className="flex items-center gap-2 text-sm sm:col-span-2">
              <Checkbox
                checked={form.watch("isDefault")}
                onCheckedChange={(checked) => form.setValue("isDefault", !!checked)}
              />
              Asosiy manzil sifatida belgilash
            </label>
            <div className="sm:col-span-2">
              <Button type="submit" disabled={addAddress.isPending}>
                {addAddress.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />}
                Manzil qo&apos;shish
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}

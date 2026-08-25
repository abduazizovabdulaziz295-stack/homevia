"use client";

import * as React from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { Plus, Pencil, Trash2, Tag, Loader2 } from "lucide-react";
import {
  useAdminPromoCodes,
  useCreatePromoCode,
  useUpdatePromoCode,
  useDeletePromoCode,
  PromoCodeFormValues,
} from "@/hooks/use-admin-promo";
import { useAdminCategories } from "@/hooks/use-admin-categories";
import { PromoCode } from "@/types";
import { ApiClientError } from "@/lib/api";
import { formatCurrency, formatDate } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/shared/empty-state";
import { Skeleton } from "@/components/ui/skeleton";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";

const NONE_CATEGORY = "__all__";

const emptyForm: PromoCodeFormValues = {
  code: "",
  discountType: "PERCENT",
  discountValue: 10,
  minOrderAmount: 0,
  applicableCategory: undefined,
  newCustomersOnly: false,
  maxUsesPerCustomer: 1,
  isActive: true,
};

export default function AdminPromoCodesPage() {
  const { data: promoCodes, isLoading } = useAdminPromoCodes();
  const { data: categories } = useAdminCategories();
  const createPromo = useCreatePromoCode();
  const updatePromo = useUpdatePromoCode();
  const deletePromo = useDeletePromoCode();

  const [editing, setEditing] = React.useState<PromoCode | null>(null);
  const [formOpen, setFormOpen] = React.useState(false);
  const [pendingDelete, setPendingDelete] = React.useState<PromoCode | null>(null);

  const form = useForm<PromoCodeFormValues>({ defaultValues: emptyForm });

  function openCreate() {
    setEditing(null);
    form.reset(emptyForm);
    setFormOpen(true);
  }

  function openEdit(promo: PromoCode) {
    setEditing(promo);
    form.reset({
      code: promo.code,
      discountType: promo.discountType,
      discountValue: promo.discountValue,
      minOrderAmount: promo.minOrderAmount,
      startsAt: promo.startsAt?.slice(0, 10),
      expiresAt: promo.expiresAt?.slice(0, 10),
      applicableCategory: typeof promo.applicableCategory === "object" ? promo.applicableCategory?._id : promo.applicableCategory,
      newCustomersOnly: promo.newCustomersOnly,
      maxUses: promo.maxUses,
      maxUsesPerCustomer: promo.maxUsesPerCustomer,
      isActive: promo.isActive,
    });
    setFormOpen(true);
  }

  async function onSubmit(values: PromoCodeFormValues) {
    const payload = {
      ...values,
      code: values.code.toUpperCase(),
      applicableCategory: values.applicableCategory === NONE_CATEGORY ? undefined : values.applicableCategory,
    };
    try {
      if (editing) {
        await updatePromo.mutateAsync({ id: editing._id, ...payload });
        toast.success("Promokod yangilandi");
      } else {
        await createPromo.mutateAsync(payload);
        toast.success("Promokod yaratildi");
      }
      setFormOpen(false);
    } catch (err) {
      toast.error(err instanceof ApiClientError ? err.message : "Xatolik yuz berdi");
    }
  }

  async function confirmDelete() {
    if (!pendingDelete) return;
    try {
      await deletePromo.mutateAsync(pendingDelete._id);
      toast.success("Promokod o'chirildi");
    } catch (err) {
      toast.error(err instanceof ApiClientError ? err.message : "O'chirishda xatolik");
    } finally {
      setPendingDelete(null);
    }
  }

  const isPending = createPromo.isPending || updatePromo.isPending;

  return (
    <div className="flex flex-col gap-5">
      <div className="flex justify-end">
        <Button onClick={openCreate}>
          <Plus className="h-4 w-4" /> Yangi promokod
        </Button>
      </div>

      {isLoading ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <Skeleton key={i} className="h-40 rounded-2xl" />
          ))}
        </div>
      ) : !promoCodes?.length ? (
        <EmptyState icon={Tag} title="Promokodlar yo'q" description="Birinchi promokodingizni yarating" />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {promoCodes.map((promo) => (
            <div key={promo._id} className="flex flex-col gap-3 rounded-2xl border border-border bg-card p-5">
              <div className="flex items-start justify-between">
                <div>
                  <p className="font-mono text-lg font-bold tracking-wider">{promo.code}</p>
                  <p className="text-sm text-muted-foreground">
                    {promo.discountType === "PERCENT" ? `${promo.discountValue}% chegirma` : `${formatCurrency(promo.discountValue)} chegirma`}
                  </p>
                </div>
                <Badge variant={promo.isActive ? "success" : "secondary"}>{promo.isActive ? "Faol" : "Nofaol"}</Badge>
              </div>

              <div className="flex flex-col gap-1 text-xs text-muted-foreground">
                {promo.minOrderAmount > 0 && <span>Min. buyurtma: {formatCurrency(promo.minOrderAmount)}</span>}
                {promo.applicableCategory && typeof promo.applicableCategory === "object" && (
                  <span>Kategoriya: {promo.applicableCategory.name}</span>
                )}
                {promo.newCustomersOnly && <span>Faqat yangi mijozlar</span>}
                {promo.expiresAt && <span>Tugash sanasi: {formatDate(promo.expiresAt)}</span>}
                <span>
                  Ishlatilgan: {promo.usedCount}{promo.maxUses ? ` / ${promo.maxUses}` : ""} · Har mijoz uchun: {promo.maxUsesPerCustomer}
                </span>
              </div>

              <div className="mt-auto flex gap-2 pt-2">
                <Button variant="outline" size="sm" className="flex-1" onClick={() => openEdit(promo)}>
                  <Pencil className="h-3.5 w-3.5" /> Tahrirlash
                </Button>
                <Button variant="ghost" size="icon" onClick={() => setPendingDelete(promo)}>
                  <Trash2 className="h-4 w-4 text-destructive" />
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}

      <Dialog open={formOpen} onOpenChange={setFormOpen}>
        <DialogContent className="max-h-[85vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{editing ? "Promokodni tahrirlash" : "Yangi promokod"}</DialogTitle>
          </DialogHeader>
          <form onSubmit={form.handleSubmit(onSubmit)} className="flex flex-col gap-4">
            <div className="space-y-1.5">
              <Label>Promokod</Label>
              <Input {...form.register("code", { required: true })} placeholder="SUMMER25" className="uppercase" />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label>Chegirma turi</Label>
                <Select value={form.watch("discountType")} onValueChange={(v) => form.setValue("discountType", v as "PERCENT" | "FIXED")}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="PERCENT">Foiz (%)</SelectItem>
                    <SelectItem value="FIXED">Summa (UZS)</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label>Qiymati</Label>
                <Input type="number" {...form.register("discountValue", { valueAsNumber: true, required: true })} />
              </div>
            </div>

            <div className="space-y-1.5">
              <Label>Minimal buyurtma summasi (UZS)</Label>
              <Input type="number" {...form.register("minOrderAmount", { valueAsNumber: true })} />
            </div>

            <div className="space-y-1.5">
              <Label>Faqat shu kategoriyaga (ixtiyoriy)</Label>
              <Select
                value={form.watch("applicableCategory") ?? NONE_CATEGORY}
                onValueChange={(v) => form.setValue("applicableCategory", v)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Barcha kategoriyalar" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value={NONE_CATEGORY}>Barcha kategoriyalar</SelectItem>
                  {categories?.map((c) => (
                    <SelectItem key={c._id} value={c._id}>
                      {c.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label>Boshlanish sanasi</Label>
                <Input type="date" {...form.register("startsAt")} />
              </div>
              <div className="space-y-1.5">
                <Label>Tugash sanasi</Label>
                <Input type="date" {...form.register("expiresAt")} />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label>Umumiy limit (bo&apos;sh = cheksiz)</Label>
                <Input type="number" {...form.register("maxUses", { valueAsNumber: true })} />
              </div>
              <div className="space-y-1.5">
                <Label>Har mijoz uchun limit</Label>
                <Input type="number" {...form.register("maxUsesPerCustomer", { valueAsNumber: true })} />
              </div>
            </div>

            <label className="flex items-center justify-between rounded-xl border border-border p-3">
              <span className="text-sm">Faqat yangi mijozlar uchun</span>
              <Switch checked={form.watch("newCustomersOnly")} onCheckedChange={(v) => form.setValue("newCustomersOnly", v)} />
            </label>

            <label className="flex items-center justify-between rounded-xl border border-border p-3">
              <span className="text-sm">Faol</span>
              <Switch checked={form.watch("isActive")} onCheckedChange={(v) => form.setValue("isActive", v)} />
            </label>

            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setFormOpen(false)}>
                Bekor qilish
              </Button>
              <Button type="submit" disabled={isPending}>
                {isPending && <Loader2 className="h-4 w-4 animate-spin" />}
                Saqlash
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <Dialog open={!!pendingDelete} onOpenChange={(open) => !open && setPendingDelete(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Promokodni o&apos;chirish</DialogTitle>
          </DialogHeader>
          <p className="text-sm text-muted-foreground">
            &ldquo;{pendingDelete?.code}&rdquo; promokodini o&apos;chirishni tasdiqlaysizmi?
          </p>
          <DialogFooter>
            <Button variant="outline" onClick={() => setPendingDelete(null)}>
              Bekor qilish
            </Button>
            <Button variant="destructive" onClick={confirmDelete}>
              O&apos;chirish
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
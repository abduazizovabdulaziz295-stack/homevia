"use client";

import * as React from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Loader2, Send, ShoppingBag, Truck, Store, Banknote, CreditCard, Tag, X } from "lucide-react";
import { useCartStore } from "@/store/cart-store";
import { useIsAuthenticated } from "@/hooks/use-auth";
import { useStoreSettings } from "@/hooks/use-settings";
import { useCreateOrder } from "@/hooks/use-orders";
import { useValidatePromo, ValidatePromoResult } from "@/hooks/use-promo";
import { useUIStore } from "@/store/ui-store";
import { formatCurrency, cn } from "@/lib/utils";
import { ApiClientError } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Separator } from "@/components/ui/separator";
import { EmptyState } from "@/components/shared/empty-state";

const checkoutSchema = z.object({
  name: z.string().trim().min(2, "Ismingizni kiriting"),
  phone: z.string().trim().regex(/^\+?\d{9,15}$/, "Telefon raqam noto'g'ri"),
  city: z.string().trim().min(2, "Shaharni kiriting"),
  address: z.string().trim().min(3, "Manzilni kiriting"),
  comment: z.string().max(500).optional(),
  deliveryMethod: z.enum(["COURIER", "PICKUP"]),
  paymentMethod: z.enum(["CASH", "CARD", "ONLINE"]),
});
type CheckoutForm = z.infer<typeof checkoutSchema>;

export default function CheckoutPage() {
  const router = useRouter();
  const { items, subtotal, clear } = useCartStore();
  const { isAuthenticated, isLoading, user } = useIsAuthenticated();
  const { data: settings } = useStoreSettings();
  const createOrder = useCreateOrder();
  const validatePromo = useValidatePromo();
  const setLoginOpen = useUIStore((s) => s.setLoginOpen);

  const [promoInput, setPromoInput] = React.useState("");
  const [appliedPromo, setAppliedPromo] = React.useState<ValidatePromoResult | null>(null);
  const [promoError, setPromoError] = React.useState<string | null>(null);

  const form = useForm<CheckoutForm>({
    resolver: zodResolver(checkoutSchema),
    defaultValues: {
      name: "",
      phone: "",
      city: "Toshkent",
      address: "",
      deliveryMethod: "COURIER",
      paymentMethod: "CASH",
    },
  });

  React.useEffect(() => {
    if (user) {
      const defaultAddress = user.addresses.find((a) => a.isDefault) ?? user.addresses[0];
      form.reset({
        name: `${user.firstName} ${user.lastName ?? ""}`.trim(),
        phone: user.phone,
        city: defaultAddress?.city ?? "Toshkent",
        address: defaultAddress?.address ?? "",
        deliveryMethod: "COURIER",
        paymentMethod: "CASH",
      });
    }
  }, [user, form]);

  const deliveryMethod = form.watch("deliveryMethod");
  const deliveryFee =
    deliveryMethod === "PICKUP" ? 0 : subtotal() >= (settings?.freeDeliveryThreshold ?? 3_000_000) ? 0 : settings?.deliveryFee ?? 30_000;
  const discount = appliedPromo?.discountAmount ?? 0;
  const total = Math.max(0, subtotal() - discount) + deliveryFee;

  const orderItems = items.map((i) => ({ productId: i.productId, quantity: i.quantity, color: i.color }));

  async function handleApplyPromo() {
    if (!promoInput.trim()) return;
    setPromoError(null);
    try {
      const res = await validatePromo.mutateAsync({ code: promoInput.trim(), items: orderItems });
      setAppliedPromo(res.data);
      toast.success("Promokod qo'llandi!");
    } catch (err) {
      setAppliedPromo(null);
      setPromoError(err instanceof ApiClientError ? err.message : "Promokod noto'g'ri");
    }
  }

  function handleRemovePromo() {
    setAppliedPromo(null);
    setPromoInput("");
    setPromoError(null);
  }

  async function onSubmit(values: CheckoutForm) {
    try {
      const res = await createOrder.mutateAsync({
        items: orderItems,
        customer: { name: values.name, phone: values.phone, address: values.address, city: values.city, comment: values.comment },
        deliveryMethod: values.deliveryMethod,
        paymentMethod: values.paymentMethod,
        promoCode: appliedPromo?.code,
      });
      clear();
      toast.success("Buyurtma muvaffaqiyatli qabul qilindi!");
      router.push(`/profile/orders/${res.data._id}`);
    } catch (err) {
      toast.error(err instanceof ApiClientError ? err.message : "Buyurtma yaratishda xatolik yuz berdi");
    }
  }

  if (items.length === 0) {
    return (
      <div className="container py-16">
        <EmptyState
          icon={ShoppingBag}
          title="Savatingiz bo'sh"
          description="Buyurtma berish uchun avval mahsulot tanlang"
          action={
            <Button asChild>
              <Link href="/products">Mahsulotlarni ko&apos;rish</Link>
            </Button>
          }
        />
      </div>
    );
  }

  if (!isLoading && !isAuthenticated) {
    return (
      <div className="container py-16">
        <EmptyState
          icon={Send}
          title="Buyurtma berish uchun tizimga kiring"
          description="Telegram orqali bir necha soniyada ro'yxatdan o'tib, buyurtmangizni yakunlang"
          action={<Button onClick={() => setLoginOpen(true)}>Telegram orqali kirish</Button>}
        />
      </div>
    );
  }

  return (
    <div className="container py-8 sm:py-12">
      <h1 className="mb-8 text-2xl font-bold sm:text-3xl">Buyurtmani rasmiylashtirish</h1>

      <form onSubmit={form.handleSubmit(onSubmit)} className="grid gap-8 lg:grid-cols-[1fr_380px]">
        <div className="flex flex-col gap-6">
          <div className="rounded-2xl border border-border bg-card p-6">
            <h2 className="mb-4 text-base font-semibold">Aloqa ma&apos;lumotlari</h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label>To&apos;liq ism</Label>
                <Input {...form.register("name")} />
                {form.formState.errors.name && <p className="text-xs text-destructive">{form.formState.errors.name.message}</p>}
              </div>
              <div className="space-y-1.5">
                <Label>Telefon raqam</Label>
                <Input {...form.register("phone")} placeholder="+998901234567" />
                {form.formState.errors.phone && <p className="text-xs text-destructive">{form.formState.errors.phone.message}</p>}
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-border bg-card p-6">
            <h2 className="mb-4 text-base font-semibold">Yetkazib berish manzili</h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label>Shahar</Label>
                <Input {...form.register("city")} />
                {form.formState.errors.city && <p className="text-xs text-destructive">{form.formState.errors.city.message}</p>}
              </div>
              <div className="space-y-1.5">
                <Label>Manzil</Label>
                <Input {...form.register("address")} placeholder="Ko'cha, uy raqami" />
                {form.formState.errors.address && <p className="text-xs text-destructive">{form.formState.errors.address.message}</p>}
              </div>
            </div>
            <div className="mt-4 space-y-1.5">
              <Label>Izoh (ixtiyoriy)</Label>
              <Textarea {...form.register("comment")} placeholder="Kuryer uchun qo'shimcha ma'lumot" rows={3} />
            </div>
          </div>

          <div className="rounded-2xl border border-border bg-card p-6">
            <h2 className="mb-4 text-base font-semibold">Yetkazib berish usuli</h2>
            <div className="grid gap-3 sm:grid-cols-2">
              <RadioCard
                icon={Truck}
                label="Kuryer orqali"
                description="Manzilingizga yetkazib beramiz"
                checked={deliveryMethod === "COURIER"}
                onClick={() => form.setValue("deliveryMethod", "COURIER")}
              />
              <RadioCard
                icon={Store}
                label="Do'kondan olib ketish"
                description="Bepul, do'konimizdan oling"
                checked={deliveryMethod === "PICKUP"}
                onClick={() => form.setValue("deliveryMethod", "PICKUP")}
              />
            </div>
          </div>

          <div className="rounded-2xl border border-border bg-card p-6">
            <h2 className="mb-4 text-base font-semibold">To&apos;lov usuli</h2>
            <div className="grid gap-3 sm:grid-cols-3">
              <RadioCard
                icon={Banknote}
                label="Naqd"
                description="Yetkazib berilganda"
                checked={form.watch("paymentMethod") === "CASH"}
                onClick={() => form.setValue("paymentMethod", "CASH")}
              />
              <RadioCard
                icon={CreditCard}
                label="Karta orqali"
                description="Yetkazib berilganda"
                checked={form.watch("paymentMethod") === "CARD"}
                onClick={() => form.setValue("paymentMethod", "CARD")}
              />
              <RadioCard
                icon={CreditCard}
                label="Onlayn"
                description="Tez orada"
                checked={form.watch("paymentMethod") === "ONLINE"}
                onClick={() => form.setValue("paymentMethod", "ONLINE")}
              />
            </div>
          </div>
        </div>

        <div className="h-fit rounded-2xl border border-border bg-card p-6">
          <h2 className="text-lg font-semibold">Buyurtma xulosasi</h2>
          <div className="mt-4 flex max-h-64 flex-col gap-3 overflow-y-auto">
            {items.map((item) => (
              <div key={`${item.productId}-${item.color ?? ""}`} className="flex items-center gap-3">
                <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-lg bg-secondary">
                  {item.image && <Image src={item.image} alt={item.name} fill sizes="56px" className="object-cover" />}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium">{item.name}</p>
                  <p className="text-xs text-muted-foreground">{item.quantity} x {formatCurrency(item.price)}</p>
                </div>
                <span className="shrink-0 text-sm font-semibold">{formatCurrency(item.price * item.quantity)}</span>
              </div>
            ))}
          </div>

          <Separator className="my-4" />

          <div className="flex flex-col gap-2">
            <Label className="flex items-center gap-1.5 text-xs text-muted-foreground">
              <Tag className="h-3.5 w-3.5" /> Promokod
            </Label>
            {appliedPromo ? (
              <div className="flex items-center justify-between rounded-xl border border-success/40 bg-success/10 px-3 py-2">
                <span className="font-mono text-sm font-semibold text-success">{appliedPromo.code}</span>
                <button type="button" onClick={handleRemovePromo} className="text-muted-foreground hover:text-destructive">
                  <X className="h-4 w-4" />
                </button>
              </div>
            ) : (
              <div className="flex gap-2">
                <Input
                  value={promoInput}
                  onChange={(e) => setPromoInput(e.target.value.toUpperCase())}
                  placeholder="PROMOKOD"
                  className="uppercase"
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      handleApplyPromo();
                    }
                  }}
                />
                <Button type="button" variant="outline" onClick={handleApplyPromo} disabled={validatePromo.isPending || !promoInput.trim()}>
                  {validatePromo.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : "Qo'llash"}
                </Button>
              </div>
            )}
            {promoError && <p className="text-xs text-destructive">{promoError}</p>}
          </div>

          <Separator className="my-4" />

          <div className="flex flex-col gap-2.5 text-sm">
            <div className="flex justify-between text-muted-foreground">
              <span>Mahsulotlar narxi</span>
              <span className="text-foreground">{formatCurrency(subtotal())}</span>
            </div>
            {discount > 0 && (
              <div className="flex justify-between text-success">
                <span>Chegirma ({appliedPromo?.code})</span>
                <span>-{formatCurrency(discount)}</span>
              </div>
            )}
            <div className="flex justify-between text-muted-foreground">
              <span>Yetkazib berish</span>
              <span className="text-foreground">{deliveryFee === 0 ? "Bepul" : formatCurrency(deliveryFee)}</span>
            </div>
            <Separator />
            <div className="flex justify-between text-base font-bold">
              <span>Jami</span>
              <span>{formatCurrency(total)}</span>
            </div>
          </div>

          <Button type="submit" size="lg" className="mt-6 w-full" disabled={createOrder.isPending}>
            {createOrder.isPending && <Loader2 className="h-4 w-4 animate-spin" />}
            Buyurtmani tasdiqlash
          </Button>
        </div>
      </form>
    </div>
  );
}

function RadioCard({
  icon: Icon,
  label,
  description,
  checked,
  onClick,
}: {
  icon: React.ElementType;
  label: string;
  description: string;
  checked: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "flex flex-col items-start gap-2 rounded-xl border p-4 text-left transition-colors",
        checked ? "border-primary bg-primary/5" : "border-border hover:border-foreground/30"
      )}
    >
      <Icon className={cn("h-5 w-5", checked ? "text-primary" : "text-muted-foreground")} />
      <span className="text-sm font-semibold">{label}</span>
      <span className="text-xs text-muted-foreground">{description}</span>
    </button>
  );
}

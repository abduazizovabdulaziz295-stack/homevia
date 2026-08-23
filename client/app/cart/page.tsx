"use client";

import Link from "next/link";
import Image from "next/image";
import { Minus, Plus, ShoppingBag, Trash2, ArrowRight } from "lucide-react";
import { useCartStore } from "@/store/cart-store";
import { formatCurrency } from "@/lib/utils";
import { useStoreSettings } from "@/hooks/use-settings";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { EmptyState } from "@/components/shared/empty-state";

export default function CartPage() {
  const { items, updateQuantity, removeItem, subtotal } = useCartStore();
  const { data: settings } = useStoreSettings();

  if (items.length === 0) {
    return (
      <div className="container py-16">
        <EmptyState
          icon={ShoppingBag}
          title="Savatingiz bo'sh"
          description="Mahsulotlar bo'limiga o'tib, yoqtirgan mahsulotlaringizni qo'shing"
          action={
            <Button asChild>
              <Link href="/products">Xarid qilishni boshlash</Link>
            </Button>
          }
        />
      </div>
    );
  }

  const deliveryFee = subtotal() >= (settings?.freeDeliveryThreshold ?? 3_000_000) ? 0 : settings?.deliveryFee ?? 30_000;

  return (
    <div className="container py-8 sm:py-12">
      <h1 className="mb-8 text-2xl font-bold sm:text-3xl">Savat ({items.length})</h1>

      <div className="grid gap-8 lg:grid-cols-[1fr_360px]">
        <div className="flex flex-col divide-y divide-border rounded-2xl border border-border bg-card">
          {items.map((item) => (
            <div key={`${item.productId}-${item.color ?? ""}`} className="flex gap-4 p-5">
              <div className="relative h-24 w-24 shrink-0 overflow-hidden rounded-xl bg-secondary sm:h-28 sm:w-28">
                {item.image && <Image src={item.image} alt={item.name} fill sizes="112px" className="object-cover" />}
              </div>
              <div className="flex flex-1 flex-col justify-between">
                <div>
                  <Link href={`/products/${item.slug}`} className="font-medium hover:text-primary">
                    {item.name}
                  </Link>
                  {item.color && <p className="mt-1 text-xs text-muted-foreground">Rang: {item.color}</p>}
                  <p className="mt-1 text-sm text-muted-foreground">{formatCurrency(item.price)} / dona</p>
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1 rounded-full border border-border">
                    <button
                      className="flex h-8 w-8 items-center justify-center text-muted-foreground hover:text-foreground"
                      onClick={() => updateQuantity(item.productId, item.color, item.quantity - 1)}
                      disabled={item.quantity <= 1}
                    >
                      <Minus className="h-3.5 w-3.5" />
                    </button>
                    <span className="w-6 text-center text-sm font-medium">{item.quantity}</span>
                    <button
                      className="flex h-8 w-8 items-center justify-center text-muted-foreground hover:text-foreground"
                      onClick={() => updateQuantity(item.productId, item.color, item.quantity + 1)}
                      disabled={item.quantity >= item.stock}
                    >
                      <Plus className="h-3.5 w-3.5" />
                    </button>
                  </div>
                  <span className="font-semibold">{formatCurrency(item.price * item.quantity)}</span>
                </div>
              </div>
              <button
                onClick={() => removeItem(item.productId, item.color)}
                className="self-start text-muted-foreground hover:text-destructive"
                aria-label="O'chirish"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          ))}
        </div>

        <div className="h-fit rounded-2xl border border-border bg-card p-6">
          <h2 className="text-lg font-semibold">Buyurtma xulosasi</h2>
          <div className="mt-4 flex flex-col gap-3 text-sm">
            <div className="flex justify-between text-muted-foreground">
              <span>Mahsulotlar narxi</span>
              <span className="text-foreground">{formatCurrency(subtotal())}</span>
            </div>
            <div className="flex justify-between text-muted-foreground">
              <span>Yetkazib berish</span>
              <span className="text-foreground">{deliveryFee === 0 ? "Bepul" : formatCurrency(deliveryFee)}</span>
            </div>
            <Separator />
            <div className="flex justify-between text-base font-bold">
              <span>Jami</span>
              <span>{formatCurrency(subtotal() + deliveryFee)}</span>
            </div>
          </div>
          <Button size="lg" className="mt-6 w-full" asChild>
            <Link href="/checkout">
              Rasmiylashtirish <ArrowRight className="h-4 w-4" />
            </Link>
          </Button>
        </div>
      </div>
    </div>
  );
}

"use client";

import { use } from "react";
import Link from "next/link";
import Image from "next/image";
import { CheckCircle2, Circle, Loader2 } from "lucide-react";
import { useMyOrder } from "@/hooks/use-orders";
import { formatCurrency, formatDateTime, cn } from "@/lib/utils";
import { ORDER_STATUS_LABELS, OrderStatusBadge } from "@/components/shared/order-status-badge";
import { Separator } from "@/components/ui/separator";
import { ORDER_STATUSES_FLOW } from "@/lib/constants";

export default function OrderDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const { data: order, isLoading } = useMyOrder(id);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-24">
        <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (!order) return <p className="text-sm text-muted-foreground">Buyurtma topilmadi</p>;

  const isCancelled = order.status === "CANCELLED";
  const currentIndex = ORDER_STATUSES_FLOW.indexOf(order.status);

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold">Buyurtma #{order.orderNumber}</h1>
          <p className="text-sm text-muted-foreground">{formatDateTime(order.createdAt)}</p>
        </div>
        <OrderStatusBadge status={order.status} className="px-3 py-1.5 text-sm" />
      </div>

      {!isCancelled && (
        <div className="rounded-2xl border border-border bg-card p-6">
          <div className="flex items-center">
            {ORDER_STATUSES_FLOW.map((status, i) => (
              <div key={status} className="flex flex-1 items-center last:flex-none">
                <div className="flex flex-col items-center gap-2 text-center">
                  {i <= currentIndex ? (
                    <CheckCircle2 className="h-6 w-6 text-primary" />
                  ) : (
                    <Circle className="h-6 w-6 text-muted-foreground/40" />
                  )}
                  <span className={cn("max-w-20 text-[11px] text-muted-foreground", i <= currentIndex && "font-medium text-foreground")}>
                    {ORDER_STATUS_LABELS[status]}
                  </span>
                </div>
                {i < ORDER_STATUSES_FLOW.length - 1 && (
                  <div className={cn("mx-2 h-0.5 flex-1", i < currentIndex ? "bg-primary" : "bg-border")} />
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
        <div className="rounded-2xl border border-border bg-card p-6">
          <h2 className="mb-4 text-base font-semibold">Mahsulotlar</h2>
          <div className="flex flex-col divide-y divide-border">
            {order.items.map((item, i) => (
              <div key={i} className="flex items-center gap-4 py-3 first:pt-0 last:pb-0">
                <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-xl bg-secondary">
                  {item.image && <Image src={item.image} alt={item.name} fill sizes="64px" className="object-cover" />}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium">{item.name}</p>
                  <p className="text-xs text-muted-foreground">
                    {item.quantity} x {formatCurrency(item.price)}
                    {item.color && ` · ${item.color}`}
                  </p>
                </div>
                <span className="font-semibold">{formatCurrency(item.price * item.quantity)}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="flex flex-col gap-6">
          <div className="rounded-2xl border border-border bg-card p-6">
            <h2 className="mb-3 text-base font-semibold">Yetkazib berish</h2>
            <div className="space-y-1.5 text-sm text-muted-foreground">
              <p>{order.customer.name}</p>
              <p>{order.customer.phone}</p>
              <p>{order.customer.city}, {order.customer.address}</p>
              {order.customer.comment && <p className="italic">&ldquo;{order.customer.comment}&rdquo;</p>}
            </div>
          </div>

          <div className="rounded-2xl border border-border bg-card p-6">
            <h2 className="mb-3 text-base font-semibold">To&apos;lov</h2>
            <div className="flex flex-col gap-2 text-sm">
              <div className="flex justify-between text-muted-foreground">
                <span>Mahsulotlar</span>
                <span className="text-foreground">{formatCurrency(order.subtotal)}</span>
              </div>
              <div className="flex justify-between text-muted-foreground">
                <span>Yetkazib berish</span>
                <span className="text-foreground">{order.deliveryFee === 0 ? "Bepul" : formatCurrency(order.deliveryFee)}</span>
              </div>
              <Separator />
              <div className="flex justify-between text-base font-bold">
                <span>Jami</span>
                <span>{formatCurrency(order.total)}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <Link href="/profile/orders" className="text-sm text-primary hover:underline">
        &larr; Barcha buyurtmalarga qaytish
      </Link>
    </div>
  );
}

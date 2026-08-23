"use client";

import { use, useState } from "react";
import Image from "next/image";
import { toast } from "sonner";
import { Loader2, Send } from "lucide-react";
import { useAdminOrder, useUpdateOrderStatus } from "@/hooks/use-admin-orders";
import { formatCurrency, formatDateTime } from "@/lib/utils";
import { OrderStatus, User } from "@/types";
import { OrderStatusBadge, ORDER_STATUS_LABELS } from "@/components/shared/order-status-badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { Checkbox } from "@/components/ui/checkbox";
import { Button } from "@/components/ui/button";
import { ApiClientError } from "@/lib/api";

const ALL_STATUSES: OrderStatus[] = ["PENDING", "CONFIRMED", "PROCESSING", "SHIPPED", "DELIVERED", "CANCELLED"];

export default function AdminOrderDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const { data: order, isLoading } = useAdminOrder(id);
  const updateStatus = useUpdateOrderStatus();
  const [nextStatus, setNextStatus] = useState<OrderStatus | null>(null);
  const [notify, setNotify] = useState(true);

  if (isLoading || !order) {
    return (
      <div className="flex items-center justify-center py-24">
        <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
      </div>
    );
  }

  const customerUser = typeof order.user === "object" ? (order.user as User) : null;
  const activeStatus = nextStatus ?? order.status;

  async function applyStatus() {
    if (!nextStatus || nextStatus === order?.status) return;
    try {
      await updateStatus.mutateAsync({ id, status: nextStatus, notifyCustomer: notify });
      toast.success("Buyurtma holati yangilandi");
      setNextStatus(null);
    } catch (err) {
      toast.error(err instanceof ApiClientError ? err.message : "Xatolik yuz berdi");
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold">Buyurtma #{order.orderNumber}</h2>
          <p className="text-sm text-muted-foreground">{formatDateTime(order.createdAt)}</p>
        </div>
        <OrderStatusBadge status={order.status} className="px-3 py-1.5 text-sm" />
      </div>

      <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
        <div className="flex flex-col gap-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Mahsulotlar</CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col divide-y divide-border">
              {order.items.map((item, i) => (
                <div key={i} className="flex items-center gap-4 py-3 first:pt-0 last:pb-0">
                  <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-lg bg-secondary">
                    {item.image && <Image src={item.image} alt={item.name} fill sizes="56px" className="object-cover" />}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium">{item.name}</p>
                    <p className="text-xs text-muted-foreground">{item.quantity} x {formatCurrency(item.price)}</p>
                  </div>
                  <span className="font-semibold">{formatCurrency(item.price * item.quantity)}</span>
                </div>
              ))}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">Buyurtma tarixi</CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col gap-3">
              {order.statusHistory.map((h, i) => (
                <div key={i} className="flex items-center gap-3 text-sm">
                  <OrderStatusBadge status={h.status} />
                  <span className="text-muted-foreground">{formatDateTime(h.changedAt)}</span>
                  {h.note && <span className="text-muted-foreground">— {h.note}</span>}
                </div>
              ))}
            </CardContent>
          </Card>
        </div>

        <div className="flex flex-col gap-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Holatni o&apos;zgartirish</CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col gap-4">
              <Select value={activeStatus} onValueChange={(v) => setNextStatus(v as OrderStatus)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {ALL_STATUSES.map((s) => (
                    <SelectItem key={s} value={s}>
                      {ORDER_STATUS_LABELS[s]}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <label className="flex items-center gap-2 text-sm text-muted-foreground">
                <Checkbox checked={notify} onCheckedChange={(v) => setNotify(!!v)} />
                <Send className="h-3.5 w-3.5" /> Mijozga Telegram orqali xabar yuborish
              </label>
              <Button onClick={applyStatus} disabled={updateStatus.isPending || !nextStatus || nextStatus === order.status}>
                {updateStatus.isPending && <Loader2 className="h-4 w-4 animate-spin" />}
                Holatni saqlash
              </Button>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">Mijoz</CardTitle>
            </CardHeader>
            <CardContent className="space-y-1.5 text-sm text-muted-foreground">
              <p className="font-medium text-foreground">{order.customer.name}</p>
              <p>{order.customer.phone}</p>
              {customerUser?.telegramUsername && <p>@{customerUser.telegramUsername}</p>}
              <p>{order.customer.city}, {order.customer.address}</p>
              {order.customer.comment && <p className="italic">&ldquo;{order.customer.comment}&rdquo;</p>}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">To&apos;lov</CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col gap-2 text-sm">
              <div className="flex justify-between text-muted-foreground">
                <span>Mahsulotlar</span>
                <span className="text-foreground">{formatCurrency(order.subtotal)}</span>
              </div>
              <div className="flex justify-between text-muted-foreground">
                <span>Yetkazib berish</span>
                <span className="text-foreground">{formatCurrency(order.deliveryFee)}</span>
              </div>
              <Separator />
              <div className="flex justify-between text-base font-bold">
                <span>Jami</span>
                <span>{formatCurrency(order.total)}</span>
              </div>
              <p className="mt-2 text-xs text-muted-foreground">
                To&apos;lov usuli: {order.paymentMethod} · Yetkazib berish: {order.deliveryMethod}
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

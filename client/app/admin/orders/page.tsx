"use client";

import * as React from "react";
import Link from "next/link";
import { Search, ShoppingCart } from "lucide-react";
import { useAdminOrders } from "@/hooks/use-admin-orders";
import { useDebounce } from "@/hooks/use-debounce";
import { formatCurrency, formatDateTime } from "@/lib/utils";
import { OrderStatus } from "@/types";
import { OrderStatusBadge } from "@/components/shared/order-status-badge";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { EmptyState } from "@/components/shared/empty-state";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

const STATUS_TABS: { value: OrderStatus | "ALL"; label: string }[] = [
  { value: "ALL", label: "Barchasi" },
  { value: "PENDING", label: "Kutilmoqda" },
  { value: "CONFIRMED", label: "Tasdiqlangan" },
  { value: "PROCESSING", label: "Tayyorlanmoqda" },
  { value: "SHIPPED", label: "Yetkazilmoqda" },
  { value: "DELIVERED", label: "Yetkazilgan" },
  { value: "CANCELLED", label: "Bekor qilingan" },
];

export default function AdminOrdersPage() {
  const [search, setSearch] = React.useState("");
  const [status, setStatus] = React.useState<OrderStatus | "ALL">("ALL");
  const [page, setPage] = React.useState(1);
  const debouncedSearch = useDebounce(search, 400);

  const { data, isLoading } = useAdminOrders({
    search: debouncedSearch,
    status: status === "ALL" ? undefined : status,
    page,
    limit: 20,
  });

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative w-full sm:max-w-xs">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder="Buyurtma raqami, mijoz, telefon…"
            className="pl-10"
          />
        </div>
        <Select
          value={status}
          onValueChange={(v) => {
            setStatus(v as typeof status);
            setPage(1);
          }}
        >
          <SelectTrigger className="w-48">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {STATUS_TABS.map((tab) => (
              <SelectItem key={tab.value} value={tab.value}>
                {tab.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="overflow-x-auto rounded-2xl border border-border bg-card">
        <table className="w-full min-w-[760px] text-sm">
          <thead>
            <tr className="border-b border-border text-left text-xs uppercase tracking-wide text-muted-foreground">
              <th className="p-4 font-medium">Buyurtma</th>
              <th className="p-4 font-medium">Mijoz</th>
              <th className="p-4 font-medium">Telefon</th>
              <th className="p-4 font-medium">Jami</th>
              <th className="p-4 font-medium">Holat</th>
              <th className="p-4 font-medium">Sana</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {isLoading ? (
              Array.from({ length: 6 }).map((_, i) => (
                <tr key={i}>
                  <td className="p-4" colSpan={6}>
                    <Skeleton className="h-8 w-full" />
                  </td>
                </tr>
              ))
            ) : !data?.items.length ? (
              <tr>
                <td colSpan={6} className="p-10">
                  <EmptyState icon={ShoppingCart} title="Buyurtmalar topilmadi" />
                </td>
              </tr>
            ) : (
              data.items.map((order) => (
                <tr key={order._id} className="hover:bg-secondary/50">
                  <td className="p-4">
                    <Link href={`/admin/orders/${order._id}`} className="font-semibold text-primary hover:underline">
                      #{order.orderNumber}
                    </Link>
                    <p className="text-xs text-muted-foreground">{order.items.length} ta mahsulot</p>
                  </td>
                  <td className="p-4">{order.customer.name}</td>
                  <td className="p-4 text-muted-foreground">{order.customer.phone}</td>
                  <td className="p-4 font-medium">{formatCurrency(order.total)}</td>
                  <td className="p-4">
                    <OrderStatusBadge status={order.status} />
                  </td>
                  <td className="p-4 text-muted-foreground">{formatDateTime(order.createdAt)}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {data?.meta && data.meta.totalPages > 1 && (
        <div className="flex justify-center gap-2">
          {Array.from({ length: data.meta.totalPages }).map((_, i) => (
            <Button key={i} size="icon" variant={page === i + 1 ? "default" : "outline"} onClick={() => setPage(i + 1)}>
              {i + 1}
            </Button>
          ))}
        </div>
      )}
    </div>
  );
}

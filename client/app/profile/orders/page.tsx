"use client";

import Link from "next/link";
import Image from "next/image";
import { Package } from "lucide-react";
import { useMyOrders } from "@/hooks/use-orders";
import { formatCurrency, formatDate } from "@/lib/utils";
import { OrderStatusBadge } from "@/components/shared/order-status-badge";
import { EmptyState } from "@/components/shared/empty-state";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";

export default function OrdersPage() {
  const { data: orders, isLoading } = useMyOrders();

  if (isLoading) {
    return (
      <div className="flex flex-col gap-4">
        {Array.from({ length: 3 }).map((_, i) => (
          <Skeleton key={i} className="h-32 rounded-2xl" />
        ))}
      </div>
    );
  }

  if (!orders?.length) {
    return (
      <EmptyState
        icon={Package}
        title="Sizda hali buyurtmalar yo'q"
        description="Birinchi buyurtmangizni bering va shu yerda kuzatib boring"
        action={
          <Button asChild>
            <Link href="/products">Xarid qilish</Link>
          </Button>
        }
      />
    );
  }

  return (
    <div className="flex flex-col gap-4">
      {orders.map((order) => (
        <Link
          key={order._id}
          href={`/profile/orders/${order._id}`}
          className="flex flex-col gap-4 rounded-2xl border border-border bg-card p-5 transition-shadow hover:shadow-md sm:flex-row sm:items-center"
        >
          <div className="flex -space-x-3">
            {order.items.slice(0, 3).map((item, i) => (
              <div key={i} className="relative h-14 w-14 overflow-hidden rounded-xl border-2 border-card bg-secondary">
                {item.image && <Image src={item.image} alt={item.name} fill sizes="56px" className="object-cover" />}
              </div>
            ))}
          </div>

          <div className="flex-1">
            <div className="flex items-center gap-2">
              <p className="font-semibold">#{order.orderNumber}</p>
              <OrderStatusBadge status={order.status} />
            </div>
            <p className="mt-1 text-sm text-muted-foreground">
              {order.items.length} ta mahsulot &middot; {formatDate(order.createdAt)}
            </p>
          </div>

          <div className="text-right">
            <p className="font-bold">{formatCurrency(order.total)}</p>
          </div>
        </Link>
      ))}
    </div>
  );
}

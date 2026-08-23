"use client";

import { use } from "react";
import Link from "next/link";
import { Loader2 } from "lucide-react";
import { useAdminCustomer } from "@/hooks/use-admin-customers";
import { formatCurrency, formatDate, getInitials } from "@/lib/utils";
import { OrderStatusBadge } from "@/components/shared/order-status-badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { EmptyState } from "@/components/shared/empty-state";
import { Package } from "lucide-react";

export default function AdminCustomerDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const { data, isLoading } = useAdminCustomer(id);

  if (isLoading || !data) {
    return (
      <div className="flex items-center justify-center py-24">
        <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
      </div>
    );
  }

  const { user, orders } = data;
  const totalSpent = orders.filter((o) => o.status !== "CANCELLED").reduce((sum, o) => sum + o.total, 0);

  return (
    <div className="flex flex-col gap-6">
      <Card>
        <CardContent className="flex flex-col items-center gap-4 p-6 text-center sm:flex-row sm:text-left">
          <Avatar className="h-16 w-16">
            <AvatarFallback className="text-lg">{getInitials(user.firstName, user.lastName)}</AvatarFallback>
          </Avatar>
          <div className="flex-1">
            <h2 className="text-lg font-bold">{user.firstName} {user.lastName}</h2>
            <p className="text-sm text-muted-foreground">{user.phone}</p>
            {user.telegramUsername && <p className="text-sm text-muted-foreground">@{user.telegramUsername}</p>}
          </div>
          <div className="grid grid-cols-2 gap-6 text-center">
            <div>
              <p className="text-xl font-bold">{orders.length}</p>
              <p className="text-xs text-muted-foreground">Buyurtmalar</p>
            </div>
            <div>
              <p className="text-xl font-bold">{formatCurrency(totalSpent)}</p>
              <p className="text-xs text-muted-foreground">Jami xarid</p>
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="grid gap-4 sm:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Ro&apos;yxatdan o&apos;tgan sana</CardTitle>
          </CardHeader>
          <CardContent className="text-sm text-muted-foreground">{formatDate(user.createdAt)}</CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Manzillar</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-1 text-sm text-muted-foreground">
            {user.addresses.length === 0 ? "Manzil qo'shilmagan" : user.addresses.map((a, i) => <p key={i}>{a.city}, {a.address}</p>)}
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Buyurtmalar tarixi</CardTitle>
        </CardHeader>
        <CardContent>
          {orders.length === 0 ? (
            <EmptyState icon={Package} title="Hali buyurtmalar yo'q" />
          ) : (
            <div className="flex flex-col divide-y divide-border">
              {orders.map((order) => (
                <Link
                  key={order._id}
                  href={`/admin/orders/${order._id}`}
                  className="flex items-center justify-between gap-4 py-3 first:pt-0 last:pb-0 hover:text-primary"
                >
                  <div>
                    <p className="text-sm font-medium">#{order.orderNumber}</p>
                    <p className="text-xs text-muted-foreground">{formatDate(order.createdAt)}</p>
                  </div>
                  <OrderStatusBadge status={order.status} />
                  <span className="text-sm font-semibold">{formatCurrency(order.total)}</span>
                </Link>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

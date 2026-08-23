"use client";

import * as React from "react";
import Image from "next/image";
import { DollarSign, ShoppingCart, Users, Package, Clock, XCircle, AlertTriangle, UserPlus } from "lucide-react";
import { useAdminDashboard, useBestProducts, RangeKey } from "@/hooks/use-admin-analytics";
import { formatCurrency } from "@/lib/utils";
import { StatCard } from "@/components/admin/stat-card";
import { RevenueChart } from "@/components/admin/revenue-chart";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";

const RANGE_OPTIONS: { value: RangeKey; label: string }[] = [
  { value: "today", label: "Bugun" },
  { value: "7d", label: "7 kun" },
  { value: "30d", label: "30 kun" },
  { value: "3m", label: "3 oy" },
  { value: "1y", label: "1 yil" },
];

export default function AdminDashboardPage() {
  const [range, setRange] = React.useState<RangeKey>("30d");
  const { data, isLoading } = useAdminDashboard(range);
  const { data: bestProducts } = useBestProducts(range);

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-end">
        <Select value={range} onValueChange={(v) => setRange(v as RangeKey)}>
          <SelectTrigger className="w-40">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {RANGE_OPTIONS.map((opt) => (
              <SelectItem key={opt.value} value={opt.value}>
                {opt.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {isLoading || !data ? (
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <Skeleton key={i} className="h-28 rounded-2xl" />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          <StatCard label="Umumiy savdo" value={data.totals.totalSales} suffix=" UZS" icon={DollarSign} accent="success" />
          <StatCard label="Buyurtmalar" value={data.totals.totalOrders} icon={ShoppingCart} />
          <StatCard label="Mijozlar" value={data.totals.totalCustomers} icon={Users} />
          <StatCard label="Mahsulotlar" value={data.totals.totalProducts} icon={Package} />
          <StatCard label="Kutilayotgan" value={data.totals.pendingOrders} icon={Clock} accent="amber" />
          <StatCard label="Bajarilgan" value={data.totals.completedOrders} icon={Package} accent="success" />
          <StatCard label="Bekor qilingan" value={data.totals.cancelledOrders} icon={XCircle} accent="destructive" />
          <StatCard label="Kam qolgan" value={data.totals.lowStockProducts} icon={AlertTriangle} accent="amber" />
        </div>
      )}

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Daromad dinamikasi</CardTitle>
          </CardHeader>
          <CardContent>
            {isLoading || !data ? <Skeleton className="h-[280px]" /> : <RevenueChart data={data.charts.revenue} currency />}
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Buyurtmalar dinamikasi</CardTitle>
          </CardHeader>
          <CardContent>
            {isLoading || !data ? <Skeleton className="h-[280px]" /> : <RevenueChart data={data.charts.orders} />}
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="text-base">Eng ko&apos;p sotilgan mahsulotlar</CardTitle>
        </CardHeader>
        <CardContent>
          {!bestProducts?.length ? (
            <p className="py-6 text-center text-sm text-muted-foreground">Ma&apos;lumot yo&apos;q</p>
          ) : (
            <div className="flex flex-col divide-y divide-border">
              {bestProducts.map((p, i) => (
                <div key={p._id} className="flex items-center gap-4 py-3 first:pt-0 last:pb-0">
                  <span className="w-5 text-sm font-semibold text-muted-foreground">{i + 1}</span>
                  <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-lg bg-secondary">
                    {p.image && <Image src={p.image} alt={p.name} fill sizes="48px" className="object-cover" />}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium">{p.name}</p>
                    <p className="text-xs text-muted-foreground">{p.unitsSold} dona sotildi</p>
                  </div>
                  <span className="text-sm font-semibold">{formatCurrency(p.revenue)}</span>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {!isLoading && data && data.totals.newCustomers > 0 && (
        <Card className="border-primary/30 bg-primary/5">
          <CardContent className="flex items-center gap-3 p-5">
            <UserPlus className="h-5 w-5 text-primary" />
            <p className="text-sm">
              Tanlangan davrda <strong>{data.totals.newCustomers}</strong> ta yangi mijoz ro&apos;yxatdan o&apos;tdi.
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

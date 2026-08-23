"use client";

import * as React from "react";
import Image from "next/image";
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { useAdminDashboard, useBestProducts, useBestCategories, useBestCustomers, RangeKey } from "@/hooks/use-admin-analytics";
import { formatCompactNumber, formatCurrency } from "@/lib/utils";
import { StatCard } from "@/components/admin/stat-card";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { DollarSign, ShoppingCart, TrendingUp, Users } from "lucide-react";

const RANGE_OPTIONS: { value: RangeKey; label: string }[] = [
  { value: "today", label: "Bugun" },
  { value: "7d", label: "7 kun" },
  { value: "30d", label: "30 kun" },
  { value: "3m", label: "3 oy" },
  { value: "1y", label: "1 yil" },
];

export default function AdminAnalyticsPage() {
  const [range, setRange] = React.useState<RangeKey>("30d");
  const { data: dashboard, isLoading: dashboardLoading } = useAdminDashboard(range);
  const { data: bestProducts } = useBestProducts(range);
  const { data: bestCategories } = useBestCategories(range);
  const { data: bestCustomers } = useBestCustomers(range);

  const avgOrderValue =
    dashboard && dashboard.totals.totalOrders > 0 ? dashboard.totals.totalSales / dashboard.totals.totalOrders : 0;

  return (
    <div className="flex flex-col gap-6">
      <div className="flex justify-end">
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

      {dashboardLoading || !dashboard ? (
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-28 rounded-2xl" />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          <StatCard label="Umumiy daromad" value={dashboard.totals.totalSales} suffix=" UZS" icon={DollarSign} accent="success" />
          <StatCard label="Buyurtmalar" value={dashboard.totals.totalOrders} icon={ShoppingCart} />
          <StatCard label="O'rtacha buyurtma" value={Math.round(avgOrderValue)} suffix=" UZS" icon={TrendingUp} />
          <StatCard label="Yangi mijozlar" value={dashboard.totals.newCustomers} icon={Users} />
        </div>
      )}

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Eng ko&apos;p sotilgan kategoriyalar</CardTitle>
          </CardHeader>
          <CardContent>
            {!bestCategories?.length ? (
              <p className="py-6 text-center text-sm text-muted-foreground">Ma&apos;lumot yo&apos;q</p>
            ) : (
              <ResponsiveContainer width="100%" height={260}>
                <BarChart data={bestCategories} layout="vertical" margin={{ left: 12 }}>
                  <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="hsl(var(--border))" />
                  <XAxis type="number" tick={{ fontSize: 11, fill: "hsl(var(--muted-foreground))" }} tickFormatter={(v) => formatCompactNumber(v)} axisLine={false} tickLine={false} />
                  <YAxis type="category" dataKey="name" width={110} tick={{ fontSize: 11, fill: "hsl(var(--muted-foreground))" }} axisLine={false} tickLine={false} />
                  <Tooltip
                    contentStyle={{ background: "hsl(var(--popover))", border: "1px solid hsl(var(--border))", borderRadius: "0.75rem", fontSize: "0.8rem" }}
                    formatter={(v: number) => [formatCurrency(v), "Daromad"]}
                  />
                  <Bar dataKey="revenue" fill="hsl(var(--primary))" radius={[0, 6, 6, 0]} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Eng faol mijozlar</CardTitle>
          </CardHeader>
          <CardContent>
            {!bestCustomers?.length ? (
              <p className="py-6 text-center text-sm text-muted-foreground">Ma&apos;lumot yo&apos;q</p>
            ) : (
              <div className="flex flex-col divide-y divide-border">
                {bestCustomers.map((c, i) => (
                  <div key={c._id} className="flex items-center justify-between gap-3 py-3 first:pt-0 last:pb-0">
                    <div className="flex items-center gap-3">
                      <span className="w-5 text-sm font-semibold text-muted-foreground">{i + 1}</span>
                      <div>
                        <p className="text-sm font-medium">{c.user.firstName} {c.user.lastName}</p>
                        <p className="text-xs text-muted-foreground">{c.orders} ta buyurtma</p>
                      </div>
                    </div>
                    <span className="text-sm font-semibold">{formatCurrency(c.totalSpent)}</span>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Eng ko&apos;p sotilgan mahsulotlar</CardTitle>
        </CardHeader>
        <CardContent>
          {!bestProducts?.length ? (
            <p className="py-6 text-center text-sm text-muted-foreground">Ma&apos;lumot yo&apos;q</p>
          ) : (
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {bestProducts.map((p, i) => (
                <div key={p._id} className="flex items-center gap-3 rounded-xl border border-border p-3">
                  <span className="text-sm font-semibold text-muted-foreground">{i + 1}</span>
                  <div className="relative h-11 w-11 shrink-0 overflow-hidden rounded-lg bg-secondary">
                    {p.image && <Image src={p.image} alt={p.name} fill sizes="44px" className="object-cover" />}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium">{p.name}</p>
                    <p className="text-xs text-muted-foreground">{p.unitsSold} dona · {formatCurrency(p.revenue)}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

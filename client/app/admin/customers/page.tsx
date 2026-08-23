"use client";

import * as React from "react";
import Link from "next/link";
import { Search, Users } from "lucide-react";
import { useAdminCustomers } from "@/hooks/use-admin-customers";
import { useDebounce } from "@/hooks/use-debounce";
import { formatCurrency, formatDate, getInitials } from "@/lib/utils";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { EmptyState } from "@/components/shared/empty-state";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";

export default function AdminCustomersPage() {
  const [search, setSearch] = React.useState("");
  const [page, setPage] = React.useState(1);
  const debouncedSearch = useDebounce(search, 400);

  const { data, isLoading } = useAdminCustomers({ search: debouncedSearch, page, limit: 20 });

  return (
    <div className="flex flex-col gap-5">
      <div className="relative w-full sm:max-w-xs">
        <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setPage(1);
          }}
          placeholder="Ism, telefon, Telegram…"
          className="pl-10"
        />
      </div>

      <div className="overflow-x-auto rounded-2xl border border-border bg-card">
        <table className="w-full min-w-[720px] text-sm">
          <thead>
            <tr className="border-b border-border text-left text-xs uppercase tracking-wide text-muted-foreground">
              <th className="p-4 font-medium">Mijoz</th>
              <th className="p-4 font-medium">Telefon</th>
              <th className="p-4 font-medium">Telegram</th>
              <th className="p-4 font-medium">Buyurtmalar</th>
              <th className="p-4 font-medium">Jami xarid</th>
              <th className="p-4 font-medium">Ro&apos;yxatdan o&apos;tgan</th>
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
                  <EmptyState icon={Users} title="Mijozlar topilmadi" />
                </td>
              </tr>
            ) : (
              data.items.map((customer) => (
                <tr key={customer._id} className="hover:bg-secondary/50">
                  <td className="p-4">
                    <Link href={`/admin/customers/${customer._id}`} className="flex items-center gap-3">
                      <Avatar className="h-8 w-8">
                        <AvatarFallback className="text-xs">{getInitials(customer.firstName, customer.lastName)}</AvatarFallback>
                      </Avatar>
                      <span className="font-medium text-primary hover:underline">
                        {customer.firstName} {customer.lastName}
                      </span>
                    </Link>
                  </td>
                  <td className="p-4 text-muted-foreground">{customer.phone}</td>
                  <td className="p-4 text-muted-foreground">{customer.telegramUsername ? `@${customer.telegramUsername}` : "—"}</td>
                  <td className="p-4">{customer.ordersCount}</td>
                  <td className="p-4 font-medium">{formatCurrency(customer.totalSpent)}</td>
                  <td className="p-4 text-muted-foreground">{formatDate(customer.createdAt)}</td>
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

"use client";

import * as React from "react";
import Link from "next/link";
import { Search, Send, Users } from "lucide-react";
import { useAdminCustomers, useBroadcastToSegment } from "@/hooks/use-admin-customers";
import { useDebounce } from "@/hooks/use-debounce";
import { formatCurrency, formatDate, getInitials } from "@/lib/utils";
import { CustomerSegment } from "@/types";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Skeleton } from "@/components/ui/skeleton";
import { EmptyState } from "@/components/shared/empty-state";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from "@/components/ui/dialog";
import { toast } from "sonner";

const SEGMENTS: { value: CustomerSegment | "all"; label: string; badgeClass?: string }[] = [
  { value: "all", label: "Hammasi" },
  { value: "vip", label: "VIP", badgeClass: "bg-amber-500/15 text-amber-600 dark:text-amber-400" },
  { value: "new", label: "Yangi", badgeClass: "bg-success/15 text-success" },
  { value: "active", label: "Faol", badgeClass: "bg-primary/15 text-primary" },
  { value: "inactive", label: "Uzoq kirmagan", badgeClass: "bg-muted text-muted-foreground" },
];

const SEGMENT_LABELS: Record<CustomerSegment, { label: string; className: string }> = {
  vip: { label: "VIP", className: "bg-amber-500/15 text-amber-600 dark:text-amber-400" },
  new: { label: "Yangi", className: "bg-success/15 text-success" },
  active: { label: "Faol", className: "bg-primary/15 text-primary" },
  inactive: { label: "Uzoq kirmagan", className: "bg-muted text-muted-foreground" },
};

export default function AdminCustomersPage() {
  const [search, setSearch] = React.useState("");
  const [page, setPage] = React.useState(1);
  const [segment, setSegment] = React.useState<CustomerSegment | "all">("all");
  const [broadcastOpen, setBroadcastOpen] = React.useState(false);
  const [message, setMessage] = React.useState("");
  const debouncedSearch = useDebounce(search, 400);

  const { data, isLoading } = useAdminCustomers({ search: debouncedSearch, page, limit: 20, segment });
  const broadcast = useBroadcastToSegment();

  const counts = data?.meta?.segmentCounts;

  function handleBroadcast() {
    if (!message.trim()) return;
    broadcast.mutate(
      { segment, message: message.trim() },
      {
        onSuccess: (res) => {
          toast.success(`${res.data.sentCount} mijozga xabar yuborildi`);
          setBroadcastOpen(false);
          setMessage("");
        },
        onError: () => toast.error("Xabar yuborishda xatolik"),
      }
    );
  }

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          {SEGMENTS.map((s) => (
            <button
              key={s.value}
              onClick={() => {
                setSegment(s.value);
                setPage(1);
              }}
              className={`rounded-full border px-3.5 py-1.5 text-sm font-medium transition-colors ${
                segment === s.value
                  ? "border-foreground bg-foreground text-background"
                  : "border-border bg-card text-muted-foreground hover:text-foreground"
              }`}
            >
              {s.label}
              {s.value !== "all" && counts && (
                <span className="ml-1.5 opacity-70">{counts[s.value as CustomerSegment] ?? 0}</span>
              )}
            </button>
          ))}
        </div>

        <Button size="sm" variant="outline" onClick={() => setBroadcastOpen(true)}>
          <Send className="h-4 w-4" /> Telegram orqali xabar
        </Button>
      </div>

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
        <table className="w-full min-w-[820px] text-sm">
          <thead>
            <tr className="border-b border-border text-left text-xs uppercase tracking-wide text-muted-foreground">
              <th className="p-4 font-medium">Mijoz</th>
              <th className="p-4 font-medium">Telefon</th>
              <th className="p-4 font-medium">Telegram</th>
              <th className="p-4 font-medium">Segment</th>
              <th className="p-4 font-medium">Buyurtmalar</th>
              <th className="p-4 font-medium">Jami xarid</th>
              <th className="p-4 font-medium">Ro&apos;yxatdan o&apos;tgan</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {isLoading ? (
              Array.from({ length: 6 }).map((_, i) => (
                <tr key={i}>
                  <td className="p-4" colSpan={7}>
                    <Skeleton className="h-8 w-full" />
                  </td>
                </tr>
              ))
            ) : !data?.items.length ? (
              <tr>
                <td colSpan={7} className="p-10">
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
                  <td className="p-4">
                    <div className="flex flex-wrap gap-1">
                      {customer.segments.length === 0 ? (
                        <span className="text-muted-foreground">—</span>
                      ) : (
                        customer.segments.map((seg) => (
                          <Badge key={seg} variant="outline" className={`border-transparent ${SEGMENT_LABELS[seg].className}`}>
                            {SEGMENT_LABELS[seg].label}
                          </Badge>
                        ))
                      )}
                    </div>
                  </td>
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

      <Dialog open={broadcastOpen} onOpenChange={setBroadcastOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Telegram orqali xabar yuborish</DialogTitle>
            <DialogDescription>
              Xabar &ldquo;{SEGMENTS.find((s) => s.value === segment)?.label}&rdquo; segmentidagi
              {counts && segment !== "all" ? ` ${counts[segment as CustomerSegment] ?? 0} ta` : ""} mijozga yuboriladi.
            </DialogDescription>
          </DialogHeader>
          <Textarea
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Masalan: 🎁 Siz uchun maxsus 15% chegirma! SEVIMLI15 promokodidan foydalaning."
            rows={5}
          />
          <DialogFooter>
            <Button variant="outline" onClick={() => setBroadcastOpen(false)}>
              Bekor qilish
            </Button>
            <Button onClick={handleBroadcast} disabled={!message.trim() || broadcast.isPending}>
              {broadcast.isPending ? "Yuborilmoqda…" : "Yuborish"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

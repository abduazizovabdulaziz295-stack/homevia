"use client";

import Link from "next/link";
import {
  Bell,
  ShoppingCart,
  XCircle,
  AlertTriangle,
  UserPlus,
  Heart,
  Package,
  Info,
  Check,
} from "lucide-react";
import { cn, formatDateTime } from "@/lib/utils";
import { AppNotification, NotificationType } from "@/types/notification";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

const ICONS: Record<NotificationType, React.ElementType> = {
  NEW_ORDER: ShoppingCart,
  ORDER_STATUS_CHANGED: Package,
  ORDER_CANCELLED: XCircle,
  LOW_STOCK: AlertTriangle,
  NEW_CUSTOMER: UserPlus,
  WISHLIST_PRICE_DROP: Heart,
  WISHLIST_DISCOUNT: Heart,
  WISHLIST_BACK_IN_STOCK: Heart,
  SYSTEM: Info,
};

interface NotificationBellProps {
  items: AppNotification[];
  unreadCount: number;
  isLoading: boolean;
  onItemClick: (n: AppNotification) => void;
  onMarkAllRead: () => void;
}

export function NotificationBell({ items, unreadCount, isLoading, onItemClick, onMarkAllRead }: NotificationBellProps) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon" className="relative shrink-0" aria-label="Bildirishnomalar">
          <Bell className="h-[1.15rem] w-[1.15rem]" />
          {unreadCount > 0 && (
            <Badge className="absolute -right-1 -top-1 h-[1.125rem] min-w-[1.125rem] justify-center rounded-full px-1 text-[10px]">
              {unreadCount > 9 ? "9+" : unreadCount}
            </Badge>
          )}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-80 p-0">
        <div className="flex items-center justify-between border-b border-border px-4 py-3">
          <span className="text-sm font-semibold">Bildirishnomalar</span>
          {unreadCount > 0 && (
            <button onClick={onMarkAllRead} className="flex items-center gap-1 text-xs text-primary hover:underline">
              <Check className="h-3 w-3" /> Hammasini o&apos;qish
            </button>
          )}
        </div>
        <div className="max-h-96 overflow-y-auto">
          {isLoading ? (
            <p className="p-6 text-center text-sm text-muted-foreground">Yuklanmoqda…</p>
          ) : items.length === 0 ? (
            <p className="p-6 text-center text-sm text-muted-foreground">Hozircha bildirishnoma yo&apos;q</p>
          ) : (
            items.map((n) => {
              const Icon = ICONS[n.type] ?? Info;
              const rowClassName = cn(
                "flex w-full items-start gap-3 border-b border-border px-4 py-3 text-left transition-colors last:border-0 hover:bg-secondary",
                !n.isRead && "bg-primary/5"
              );
              const rowContent = (
                <>
                  <div className={cn("mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full", !n.isRead ? "bg-primary/15 text-primary" : "bg-secondary text-muted-foreground")}>
                    <Icon className="h-4 w-4" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className={cn("text-sm", !n.isRead && "font-semibold")}>{n.title}</p>
                    <p className="mt-0.5 line-clamp-2 text-xs text-muted-foreground">{n.message}</p>
                    <p className="mt-1 text-[11px] text-muted-foreground/70">{formatDateTime(n.createdAt)}</p>
                  </div>
                  {!n.isRead && <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-primary" />}
                </>
              );
              return n.link ? (
                <Link key={n._id} href={n.link} onClick={() => onItemClick(n)} className={rowClassName}>
                  {rowContent}
                </Link>
              ) : (
                <button key={n._id} onClick={() => onItemClick(n)} className={rowClassName}>
                  {rowContent}
                </button>
              );
            })
          )}
        </div>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

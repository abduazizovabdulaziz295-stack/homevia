import { OrderStatus } from "@/types";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

const STATUS_CONFIG: Record<OrderStatus, { label: string; className: string }> = {
  PENDING: { label: "Kutilmoqda", className: "bg-amber-100 text-amber-700 dark:bg-amber-500/15 dark:text-amber-400" },
  CONFIRMED: { label: "Tasdiqlandi", className: "bg-blue-100 text-blue-700 dark:bg-blue-500/15 dark:text-blue-400" },
  PROCESSING: { label: "Tayyorlanmoqda", className: "bg-violet-100 text-violet-700 dark:bg-violet-500/15 dark:text-violet-400" },
  SHIPPED: { label: "Yetkazilmoqda", className: "bg-cyan-100 text-cyan-700 dark:bg-cyan-500/15 dark:text-cyan-400" },
  DELIVERED: { label: "Yetkazib berildi", className: "bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-400" },
  CANCELLED: { label: "Bekor qilindi", className: "bg-red-100 text-red-700 dark:bg-red-500/15 dark:text-red-400" },
};

export function OrderStatusBadge({ status, className }: { status: OrderStatus; className?: string }) {
  const config = STATUS_CONFIG[status];
  return (
    <Badge variant="outline" className={cn("border-0", config.className, className)}>
      {config.label}
    </Badge>
  );
}

export const ORDER_STATUS_LABELS: Record<OrderStatus, string> = Object.fromEntries(
  Object.entries(STATUS_CONFIG).map(([k, v]) => [k, v.label])
) as Record<OrderStatus, string>;

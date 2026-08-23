import { LucideIcon, TrendingUp } from "lucide-react";
import { cn } from "@/lib/utils";
import { NumberTicker } from "@/components/magicui/number-ticker";

export function StatCard({
  label,
  value,
  icon: Icon,
  prefix,
  suffix,
  accent = "primary",
  hint,
}: {
  label: string;
  value: number;
  icon: LucideIcon;
  prefix?: string;
  suffix?: string;
  accent?: "primary" | "success" | "destructive" | "amber";
  hint?: string;
}) {
  const accentClass = {
    primary: "bg-primary/10 text-primary",
    success: "bg-success/10 text-success",
    destructive: "bg-destructive/10 text-destructive",
    amber: "bg-amber-500/10 text-amber-500",
  }[accent];

  return (
    <div className="rounded-2xl border border-border bg-card p-5">
      <div className="flex items-center justify-between">
        <span className="text-sm text-muted-foreground">{label}</span>
        <div className={cn("flex h-9 w-9 items-center justify-center rounded-full", accentClass)}>
          <Icon className="h-4 w-4" />
        </div>
      </div>
      <p className="mt-3 text-2xl font-extrabold tabular-nums">
        <NumberTicker value={value} prefix={prefix} suffix={suffix} />
      </p>
      {hint && (
        <p className="mt-1 flex items-center gap-1 text-xs text-muted-foreground">
          <TrendingUp className="h-3 w-3" /> {hint}
        </p>
      )}
    </div>
  );
}

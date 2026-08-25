"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Package,
  FolderTree,
  ShoppingCart,
  Users,
  BarChart3,
  Settings,
  LogOut,
  Tag,
} from "lucide-react";
import { cn, getInitials } from "@/lib/utils";
import { useAdminMe, useAdminLogout } from "@/hooks/use-admin-auth";
import { useRouter } from "next/navigation";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";

const NAV = [
  { href: "/admin", label: "Boshqaruv paneli", icon: LayoutDashboard, exact: true },
  { href: "/admin/products", label: "Mahsulotlar", icon: Package },
  { href: "/admin/categories", label: "Kategoriyalar", icon: FolderTree },
  { href: "/admin/orders", label: "Buyurtmalar", icon: ShoppingCart },
  { href: "/admin/promocodes", label: "Promokodlar", icon: Tag },
  { href: "/admin/customers", label: "Mijozlar", icon: Users },
  { href: "/admin/analytics", label: "Analitika", icon: BarChart3 },
  { href: "/admin/settings", label: "Sozlamalar", icon: Settings },
];

export function AdminSidebar({ className }: { className?: string }) {
  const pathname = usePathname();
  const { data: admin } = useAdminMe();
  const logout = useAdminLogout();
  const router = useRouter();

  return (
    <aside className={cn("flex h-full flex-col border-r border-border bg-card", className)}>
      <div className="flex h-16 items-center gap-2 border-b border-border px-6">
        <span className="font-display text-lg font-extrabold tracking-tight">
          HOME<span className="text-primary">VIA</span>
        </span>
        <span className="rounded-full bg-secondary px-2 py-0.5 text-[10px] font-semibold text-muted-foreground">ADMIN</span>
      </div>

      <nav className="flex-1 overflow-y-auto p-3">
        {NAV.map((item) => {
          const active = item.exact ? pathname === item.href : pathname?.startsWith(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground",
                active && "bg-primary/10 text-primary hover:bg-primary/10 hover:text-primary"
              )}
            >
              <item.icon className="h-4 w-4" /> {item.label}
            </Link>
          );
        })}
      </nav>

      <div className="border-t border-border p-4">
        <div className="flex items-center gap-3">
          <Avatar className="h-9 w-9">
            <AvatarFallback className="text-xs">{getInitials(admin?.firstName, admin?.lastName)}</AvatarFallback>
          </Avatar>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-medium">{admin?.firstName} {admin?.lastName}</p>
            <p className="truncate text-xs text-muted-foreground">{admin?.role}</p>
          </div>
          <button
            onClick={() => logout.mutate(undefined, { onSuccess: () => router.push("/admin/login") })}
            className="text-muted-foreground hover:text-destructive"
            aria-label="Chiqish"
          >
            <LogOut className="h-4 w-4" />
          </button>
        </div>
      </div>
    </aside>
  );
}

export { NAV as ADMIN_NAV };

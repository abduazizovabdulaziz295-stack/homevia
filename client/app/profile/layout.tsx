"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { User, Package, Heart, MapPin, ShieldCheck, LogOut, Loader2 } from "lucide-react";
import { cn, getInitials } from "@/lib/utils";
import { useIsAuthenticated, useLogout } from "@/hooks/use-auth";
import { useUIStore } from "@/store/ui-store";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/shared/empty-state";

const NAV = [
  { href: "/profile", label: "Shaxsiy ma'lumotlar", icon: User },
  { href: "/profile/orders", label: "Buyurtmalarim", icon: Package },
  { href: "/profile/wishlist", label: "Sevimlilar", icon: Heart },
  { href: "/profile/addresses", label: "Manzillar", icon: MapPin },
  { href: "/profile/security", label: "Xavfsizlik", icon: ShieldCheck },
];

export default function ProfileLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { isAuthenticated, isLoading, user } = useIsAuthenticated();
  const setLoginOpen = useUIStore((s) => s.setLoginOpen);
  const logout = useLogout();
  const router = useRouter();

  if (isLoading) {
    return (
      <div className="container flex items-center justify-center py-24">
        <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (!isAuthenticated || !user) {
    return (
      <div className="container py-16">
        <EmptyState
          icon={User}
          title="Profilni ko'rish uchun tizimga kiring"
          description="Telegram orqali kirib, buyurtmalaringiz va profilingizni boshqaring"
          action={<Button onClick={() => setLoginOpen(true)}>Telegram orqali kirish</Button>}
        />
      </div>
    );
  }

  return (
    <div className="container py-8 sm:py-12">
      <div className="grid gap-8 lg:grid-cols-[280px_1fr]">
        <aside className="flex flex-col gap-6">
          <div className="flex items-center gap-3 rounded-2xl border border-border bg-card p-5">
            <Avatar className="h-12 w-12">
              <AvatarFallback>{getInitials(user.firstName, user.lastName)}</AvatarFallback>
            </Avatar>
            <div className="min-w-0">
              <p className="truncate font-semibold">{user.firstName} {user.lastName}</p>
              <p className="truncate text-xs text-muted-foreground">{user.phone}</p>
            </div>
          </div>

          <nav className="flex gap-1 overflow-x-auto rounded-2xl border border-border bg-card p-2 lg:flex-col lg:overflow-visible">
            {NAV.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "flex shrink-0 items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-sm font-medium text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground",
                  pathname === item.href && "bg-secondary text-foreground"
                )}
              >
                <item.icon className="h-4 w-4" /> {item.label}
              </Link>
            ))}
            <button
              onClick={() => {
                logout.mutate(undefined, { onSuccess: () => router.push("/") });
              }}
              className="flex shrink-0 items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-sm font-medium text-destructive transition-colors hover:bg-destructive/10"
            >
              <LogOut className="h-4 w-4" /> Chiqish
            </button>
          </nav>
        </aside>

        <div>{children}</div>
      </div>
    </div>
  );
}

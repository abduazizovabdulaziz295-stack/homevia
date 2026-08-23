"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, LayoutGrid, Heart, ShoppingBag, User } from "lucide-react";
import { cn } from "@/lib/utils";
import { useCartStore } from "@/store/cart-store";
import { useUIStore } from "@/store/ui-store";
import { useIsAuthenticated } from "@/hooks/use-auth";
import { Badge } from "@/components/ui/badge";

export function MobileBottomNav() {
  const pathname = usePathname();
  const totalQuantity = useCartStore((s) => s.totalQuantity());
  const setCartOpen = useUIStore((s) => s.setCartOpen);
  const setLoginOpen = useUIStore((s) => s.setLoginOpen);
  const { isAuthenticated } = useIsAuthenticated();

  if (pathname?.startsWith("/admin")) return null;

  return (
    <nav className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-background/95 backdrop-blur-lg md:hidden">
      <div className="grid grid-cols-5">
        <TabLink href="/" icon={Home} label="Bosh sahifa" active={pathname === "/"} />
        <TabLink href="/products" icon={LayoutGrid} label="Mahsulotlar" active={pathname === "/products"} />

        <button
          onClick={() => setCartOpen(true)}
          className="relative flex flex-col items-center justify-center gap-1 py-2.5 text-muted-foreground"
        >
          <span className="relative">
            <ShoppingBag className="h-5 w-5" />
            {totalQuantity > 0 && (
              <Badge className="absolute -right-2 -top-2 h-4 min-w-[1rem] justify-center rounded-full px-1 text-[9px]">
                {totalQuantity}
              </Badge>
            )}
          </span>
          <span className="text-[10px] font-medium">Savat</span>
        </button>

        <AuthGatedTab
          href="/profile/wishlist"
          icon={Heart}
          label="Sevimli"
          active={pathname === "/profile/wishlist"}
          isAuthenticated={isAuthenticated}
          onRequireAuth={() => setLoginOpen(true)}
        />
        <AuthGatedTab
          href="/profile"
          icon={User}
          label="Profil"
          active={pathname === "/profile"}
          isAuthenticated={isAuthenticated}
          onRequireAuth={() => setLoginOpen(true)}
        />
      </div>
    </nav>
  );
}

function TabLink({
  href,
  icon: Icon,
  label,
  active,
}: {
  href: string;
  icon: React.ElementType;
  label: string;
  active: boolean;
}) {
  return (
    <Link
      href={href}
      className={cn(
        "flex flex-col items-center justify-center gap-1 py-2.5 text-muted-foreground transition-colors",
        active && "text-primary"
      )}
    >
      <Icon className="h-5 w-5" />
      <span className="text-[10px] font-medium">{label}</span>
    </Link>
  );
}

function AuthGatedTab({
  href,
  icon: Icon,
  label,
  active,
  isAuthenticated,
  onRequireAuth,
}: {
  href: string;
  icon: React.ElementType;
  label: string;
  active: boolean;
  isAuthenticated: boolean;
  onRequireAuth: () => void;
}) {
  if (!isAuthenticated) {
    return (
      <button
        onClick={onRequireAuth}
        className="flex flex-col items-center justify-center gap-1 py-2.5 text-muted-foreground"
      >
        <Icon className="h-5 w-5" />
        <span className="text-[10px] font-medium">{label}</span>
      </button>
    );
  }
  return <TabLink href={href} icon={Icon} label={label} active={active} />;
}

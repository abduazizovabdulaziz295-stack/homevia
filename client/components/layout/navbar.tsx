"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Heart, Menu, ShoppingBag, User as UserIcon, LogOut, Package, Search } from "lucide-react";
import { cn, getInitials } from "@/lib/utils";
import { useUIStore } from "@/store/ui-store";
import { useCartStore } from "@/store/cart-store";
import { useIsAuthenticated, useLogout } from "@/hooks/use-auth";
import { useWishlist } from "@/hooks/use-wishlist";
import { useMyNotifications, useMarkNotificationRead, useMarkAllNotificationsRead } from "@/hooks/use-notifications";
import { NotificationBell } from "@/components/shared/notification-bell";
import { Button } from "@/components/ui/button";
import { ThemeToggle } from "./theme-toggle";
import { SearchBar } from "./search-bar";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { Badge } from "@/components/ui/badge";

const NAV_LINKS = [
  { href: "/", label: "Bosh sahifa" },
  { href: "/products", label: "Mahsulotlar" },
  { href: "/categories", label: "Kategoriyalar" },
  { href: "/about", label: "Biz haqimizda" },
  { href: "/contact", label: "Aloqa" },
];

export function Navbar() {
  const pathname = usePathname();
  const [scrolled, setScrolled] = React.useState(false);
  const [mobileOpen, setMobileOpen] = React.useState(false);
  const [mobileSearchOpen, setMobileSearchOpen] = React.useState(false);

  const setCartOpen = useUIStore((s) => s.setCartOpen);
  const setLoginOpen = useUIStore((s) => s.setLoginOpen);
  const totalQuantity = useCartStore((s) => s.totalQuantity());
  const { isAuthenticated, user } = useIsAuthenticated();
  const { data: wishlist } = useWishlist();
  const logout = useLogout();
  const { data: notifications, isLoading: notificationsLoading } = useMyNotifications();
  const markRead = useMarkNotificationRead();
  const markAllRead = useMarkAllNotificationsRead();

  React.useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const isAdminRoute = pathname?.startsWith("/admin");
  if (isAdminRoute) return null;

  return (
    <header
      className={cn(
        "sticky top-0 z-40 w-full transition-all duration-300",
        scrolled ? "glass border-b border-border shadow-sm" : "bg-background/60 backdrop-blur-md"
      )}
    >
      <div className="container flex h-16 items-center justify-between gap-4 lg:h-20">
        <div className="flex items-center gap-8">
          <Link href="/" className="flex shrink-0 items-center gap-2">
            <span className="font-display text-xl font-extrabold tracking-tight lg:text-2xl">
              HOME<span className="text-primary">VIA</span>
            </span>
          </Link>

          <nav className="hidden items-center gap-1 lg:flex">
            {NAV_LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={cn(
                  "rounded-full px-4 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground",
                  pathname === link.href && "bg-secondary text-foreground"
                )}
              >
                {link.label}
              </Link>
            ))}
          </nav>
        </div>

        <div className="hidden max-w-md flex-1 lg:block">
          <SearchBar />
        </div>

        <div className="flex items-center gap-1 sm:gap-2">
          <Button
            variant="ghost"
            size="icon"
            className="lg:hidden"
            aria-label="Qidirish"
            onClick={() => setMobileSearchOpen((v) => !v)}
          >
            <Search className="h-[1.15rem] w-[1.15rem]" />
          </Button>

          <Button
            variant="ghost"
            size="icon"
            className="relative hidden sm:inline-flex"
            aria-label="Sevimlilar"
            asChild
          >
            <Link
              href={isAuthenticated ? "/profile/wishlist" : "#"}
              onClick={(e) => {
                if (!isAuthenticated) {
                  e.preventDefault();
                  setLoginOpen(true);
                }
              }}
            >
              <Heart className="h-[1.15rem] w-[1.15rem]" />
              {!!wishlist?.products.length && (
                <Badge className="absolute -right-1 -top-1 h-[1.125rem] min-w-[1.125rem] justify-center rounded-full px-1 text-[10px]">
                  {wishlist.products.length}
                </Badge>
              )}
            </Link>
          </Button>

          <Button variant="ghost" size="icon" className="relative" aria-label="Savat" onClick={() => setCartOpen(true)}>
            <ShoppingBag className="h-[1.15rem] w-[1.15rem]" />
            {totalQuantity > 0 && (
              <Badge className="absolute -right-1 -top-1 h-[1.125rem] min-w-[1.125rem] justify-center rounded-full px-1 text-[10px]">
                {totalQuantity}
              </Badge>
            )}
          </Button>

          {isAuthenticated && (
            <NotificationBell
              items={notifications?.items ?? []}
              unreadCount={notifications?.unreadCount ?? 0}
              isLoading={notificationsLoading}
              onItemClick={(n) => !n.isRead && markRead.mutate(n._id)}
              onMarkAllRead={() => markAllRead.mutate()}
            />
          )}

          <div className="hidden sm:block">
            <ThemeToggle />
          </div>

          {isAuthenticated && user ? (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" className="gap-2 rounded-full pl-1.5 pr-3">
                  <Avatar className="h-8 w-8">
                    <AvatarFallback className="text-xs">{getInitials(user.firstName, user.lastName)}</AvatarFallback>
                  </Avatar>
                  <span className="hidden text-sm font-medium sm:inline">{user.firstName}</span>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56">
                <DropdownMenuLabel>
                  {user.firstName} {user.lastName}
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem asChild>
                  <Link href="/profile">
                    <UserIcon /> Profil
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuItem asChild>
                  <Link href="/profile/orders">
                    <Package /> Buyurtmalarim
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuItem asChild>
                  <Link href="/profile/wishlist">
                    <Heart /> Sevimlilar
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={() => logout.mutate()} className="text-destructive focus:text-destructive">
                  <LogOut /> Chiqish
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          ) : (
            <Button size="sm" className="hidden sm:inline-flex" onClick={() => setLoginOpen(true)}>
              Kirish
            </Button>
          )}

          <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon" className="lg:hidden" aria-label="Menyu">
                <Menu className="h-5 w-5" />
              </Button>
            </SheetTrigger>
            <SheetContent side="left" className="w-4/5 sm:max-w-xs">
              <SheetHeader>
                <SheetTitle>
                  HOME<span className="text-primary">VIA</span>
                </SheetTitle>
              </SheetHeader>
              <nav className="mt-6 flex flex-col gap-1">
                {NAV_LINKS.map((link) => (
                  <Link
                    key={link.href}
                    href={link.href}
                    onClick={() => setMobileOpen(false)}
                    className={cn(
                      "rounded-xl px-4 py-3 text-sm font-medium text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground",
                      pathname === link.href && "bg-secondary text-foreground"
                    )}
                  >
                    {link.label}
                  </Link>
                ))}
                {!isAuthenticated && (
                  <Button
                    className="mt-4"
                    onClick={() => {
                      setMobileOpen(false);
                      setLoginOpen(true);
                    }}
                  >
                    Telegram orqali kirish
                  </Button>
                )}
              </nav>
              <div className="mt-auto flex items-center justify-between border-t border-border pt-4">
                <span className="text-sm text-muted-foreground">Mavzu</span>
                <ThemeToggle />
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>

      {mobileSearchOpen && (
        <div className="border-t border-border p-3 lg:hidden">
          <SearchBar onNavigate={() => setMobileSearchOpen(false)} />
        </div>
      )}
    </header>
  );
}

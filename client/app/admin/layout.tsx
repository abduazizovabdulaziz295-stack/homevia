"use client";

import * as React from "react";
import { usePathname, useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import { useAdminMe } from "@/hooks/use-admin-auth";
import { AdminSidebar } from "@/components/admin/sidebar";
import { AdminTopbar } from "@/components/admin/topbar";

const TITLES: Record<string, string> = {
  "/admin": "Boshqaruv paneli",
  "/admin/products": "Mahsulotlar",
  "/admin/categories": "Kategoriyalar",
  "/admin/orders": "Buyurtmalar",
  "/admin/promocodes": "Promokodlar",
  "/admin/customers": "Mijozlar",
  "/admin/analytics": "Analitika",
  "/admin/settings": "Sozlamalar",
};

function resolveTitle(pathname: string): string {
  if (TITLES[pathname]) return TITLES[pathname];
  const base = "/" + pathname.split("/").slice(1, 3).join("/");
  return TITLES[base] ?? "Admin";
}

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  if (pathname === "/admin/login") {
    return <>{children}</>;
  }

  return <AdminGuard>{children}</AdminGuard>;
}

function AdminGuard({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const { data: admin, isLoading, isError } = useAdminMe();

  React.useEffect(() => {
    if (!isLoading && (!admin || isError)) {
      router.replace("/admin/login");
    }
  }, [isLoading, admin, isError, router]);

  if (isLoading || !admin) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <div className="grid min-h-screen lg:grid-cols-[260px_1fr]">
      <AdminSidebar className="hidden lg:flex" />
      <div className="flex flex-col">
        <AdminTopbar title={resolveTitle(pathname ?? "/admin")} />
        <main className="flex-1 bg-secondary/20 p-4 sm:p-6">{children}</main>
      </div>
    </div>
  );
}

"use client";

import * as React from "react";
import { Menu } from "lucide-react";
import { ThemeToggle } from "@/components/layout/theme-toggle";
import { NotificationBell } from "@/components/shared/notification-bell";
import { useAdminNotifications, useMarkAdminNotificationRead, useMarkAllAdminNotificationsRead } from "@/hooks/use-admin-notifications";
import { Sheet, SheetContent, SheetTitle } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { AdminSidebar } from "./sidebar";
import { VisuallyHidden } from "@/components/shared/visually-hidden";

export function AdminTopbar({ title }: { title: string }) {
  const [open, setOpen] = React.useState(false);
  const { data: notifications, isLoading } = useAdminNotifications();
  const markRead = useMarkAdminNotificationRead();
  const markAllRead = useMarkAllAdminNotificationsRead();

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b border-border bg-background/90 px-4 backdrop-blur-lg sm:px-6">
      <div className="flex items-center gap-3">
        <Sheet open={open} onOpenChange={setOpen}>
          <Button variant="ghost" size="icon" className="lg:hidden" onClick={() => setOpen(true)}>
            <Menu className="h-5 w-5" />
          </Button>
          <SheetContent side="left" className="w-72 p-0">
            <VisuallyHidden>
              <SheetTitle>Admin menyu</SheetTitle>
            </VisuallyHidden>
            <AdminSidebar className="h-full border-r-0" />
          </SheetContent>
        </Sheet>
        <h1 className="text-lg font-semibold">{title}</h1>
      </div>
      <div className="flex items-center gap-1">
        <NotificationBell
          items={notifications?.items ?? []}
          unreadCount={notifications?.unreadCount ?? 0}
          isLoading={isLoading}
          onItemClick={(n) => !n.isRead && markRead.mutate(n._id)}
          onMarkAllRead={() => markAllRead.mutate()}
        />
        <ThemeToggle />
      </div>
    </header>
  );
}

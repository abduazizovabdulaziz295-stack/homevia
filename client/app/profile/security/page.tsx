"use client";

import { ShieldCheck, Send, LogOut } from "lucide-react";
import { useIsAuthenticated, useLogout } from "@/hooks/use-auth";
import { useRouter } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

export default function SecurityPage() {
  const { user } = useIsAuthenticated();
  const logout = useLogout();
  const router = useRouter();

  if (!user) return null;

  return (
    <div className="flex flex-col gap-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <ShieldCheck className="h-5 w-5 text-primary" /> Autentifikatsiya
          </CardTitle>
          <CardDescription>
            Hisobingiz Telegram orqali himoyalangan — parol talab qilinmaydi. Har bir kirish bir martalik ID va
            tasdiqlash kodi bilan tekshiriladi.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex items-center gap-3 rounded-xl border border-border p-4">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10">
              <Send className="h-5 w-5 text-primary" />
            </div>
            <div>
              <p className="text-sm font-medium">{user.telegramUsername ? `@${user.telegramUsername}` : "Telegram hisobi"}</p>
              <p className="text-xs text-muted-foreground">Ulangan va faol</p>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Seansni yakunlash</CardTitle>
          <CardDescription>Barcha qurilmalardan chiqish uchun tizimdan chiqing.</CardDescription>
        </CardHeader>
        <CardContent>
          <Button
            variant="destructive"
            onClick={() => logout.mutate(undefined, { onSuccess: () => router.push("/") })}
          >
            <LogOut className="h-4 w-4" /> Tizimdan chiqish
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}

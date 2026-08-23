"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Send, ShieldCheck, Zap } from "lucide-react";
import { useIsAuthenticated } from "@/hooks/use-auth";
import { useUIStore } from "@/store/ui-store";
import { ShimmerButton } from "@/components/magicui/shimmer-button";
import { BlurFade } from "@/components/magicui/blur-fade";

export default function LoginPage() {
  const router = useRouter();
  const { isAuthenticated, isLoading } = useIsAuthenticated();
  const setLoginOpen = useUIStore((s) => s.setLoginOpen);

  React.useEffect(() => {
    if (isAuthenticated) router.replace("/profile");
  }, [isAuthenticated, router]);

  return (
    <div className="container flex min-h-[70vh] items-center justify-center py-16">
      <BlurFade className="flex max-w-md flex-col items-center gap-6 text-center">
        <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-primary/10">
          <Send className="h-7 w-7 text-primary" />
        </div>
        <div>
          <h1 className="text-2xl font-bold">Telegram orqali kirish</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Parolsiz, xavfsiz va tezkor. Faqat Telegram akkauntingiz kifoya.
          </p>
        </div>

        <div className="grid w-full grid-cols-2 gap-3 text-left text-xs text-muted-foreground">
          <div className="flex items-center gap-2 rounded-xl border border-border p-3">
            <ShieldCheck className="h-4 w-4 shrink-0 text-primary" /> Bir martalik kod bilan himoyalangan
          </div>
          <div className="flex items-center gap-2 rounded-xl border border-border p-3">
            <Zap className="h-4 w-4 shrink-0 text-primary" /> 30 soniyada tayyor
          </div>
        </div>

        <ShimmerButton onClick={() => setLoginOpen(true)} disabled={isLoading} className="w-full">
          <Send className="h-4 w-4" /> Telegram orqali boshlash
        </ShimmerButton>
      </BlurFade>
    </div>
  );
}

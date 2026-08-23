"use client";

import { useEffect } from "react";
import { AlertTriangle } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function GlobalError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="container flex min-h-[70vh] flex-col items-center justify-center gap-5 text-center">
      <div className="flex h-20 w-20 items-center justify-center rounded-full bg-destructive/10">
        <AlertTriangle className="h-9 w-9 text-destructive" />
      </div>
      <div>
        <p className="text-lg font-semibold">Nimadir xato ketdi</p>
        <p className="mt-1 max-w-sm text-sm text-muted-foreground">
          Kutilmagan xatolik yuz berdi. Iltimos, qaytadan urinib ko&apos;ring.
        </p>
      </div>
      <Button onClick={reset}>Qaytadan urinish</Button>
    </div>
  );
}

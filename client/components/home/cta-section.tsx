import Link from "next/link";
import { ArrowRight, Send } from "lucide-react";
import { ShimmerButton } from "@/components/magicui/shimmer-button";
import { Ripple } from "@/components/magicui/ripple";
import { Button } from "@/components/ui/button";

export function CTASection() {
  return (
    <section className="container pb-14 sm:pb-20">
      <div className="relative overflow-hidden rounded-3xl border border-border bg-gradient-to-br from-primary/10 via-secondary/50 to-secondary/20 px-6 py-16 text-center sm:px-12 sm:py-20">
        <Ripple />
        <div className="relative z-10 mx-auto flex max-w-xl flex-col items-center gap-5">
          <h2 className="text-balance text-2xl font-extrabold tracking-tight sm:text-3xl lg:text-4xl">
            Bugun xarid qiling — ertaga eshigingiz oldida
          </h2>
          <p className="text-balance text-sm text-muted-foreground sm:text-base">
            Telegram orqali bir necha soniyada ro&apos;yxatdan o&apos;ting va birinchi buyurtmangizni bering.
          </p>
          <div className="flex flex-col gap-3 sm:flex-row">
            <ShimmerButton href="/products">
              Xarid qilishni boshlash <ArrowRight className="h-4 w-4" />
            </ShimmerButton>
            <Button variant="outline" size="lg" asChild>
              <Link href="/contact">
                <Send className="h-4 w-4" /> Biz bilan bog&apos;lanish
              </Link>
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
}

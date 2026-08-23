"use client";

import Link from "next/link";
import { ArrowRight, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ShimmerButton } from "@/components/magicui/shimmer-button";
import { DotPattern } from "@/components/magicui/dot-pattern";
import { WordRotate } from "@/components/magicui/word-rotate";
import { BlurFade } from "@/components/magicui/blur-fade";
import { NumberTicker } from "@/components/magicui/number-ticker";

export function Hero() {
  return (
    <section className="relative overflow-hidden border-b border-border">
      <DotPattern className="[mask-image:radial-gradient(60%_60%_at_50%_20%,black,transparent)]" />
      <div
        className="pointer-events-none absolute -top-40 left-1/2 h-[36rem] w-[56rem] -translate-x-1/2 rounded-full bg-primary/20 blur-[120px]"
        aria-hidden
      />

      <div className="container relative flex flex-col items-center gap-8 py-20 text-center sm:py-28 lg:py-32">
        <BlurFade delay={0.05}>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-secondary/70 px-4 py-1.5 text-xs font-medium text-muted-foreground">
            <Sparkles className="h-3.5 w-3.5 text-primary" />
            50+ premium mahsulot, tezkor yetkazib berish
          </span>
        </BlurFade>

        <BlurFade delay={0.15}>
          <h1 className="text-balance text-4xl font-extrabold tracking-tight sm:text-5xl lg:text-6xl">
            Uy uchun kerakli
            <br className="hidden sm:block" />{" "}
            <span className="relative inline-flex">
              <WordRotate
                words={["barcha texnika", "eng sifatli texnika", "ishonchli texnika"]}
                className="text-primary"
              />
            </span>
            <br className="hidden sm:block" />
            bir joyda
          </h1>
        </BlurFade>

        <BlurFade delay={0.25}>
          <p className="max-w-xl text-balance text-base text-muted-foreground sm:text-lg">
            Muzlatgichlardan tortib smart uy qurilmalarigacha — HOMEVIA&apos;da premium brendlarning original
            mahsulotlarini rasmiy kafolat bilan xarid qiling.
          </p>
        </BlurFade>

        <BlurFade delay={0.35} className="flex flex-col gap-3 sm:flex-row">
          <ShimmerButton href="/products">
            Mahsulotlarni ko&apos;rish <ArrowRight className="h-4 w-4" />
          </ShimmerButton>
          <Button asChild size="lg" variant="outline">
            <Link href="/products?discount=true">Chegirmalarni ko&apos;rish</Link>
          </Button>
        </BlurFade>

        <BlurFade delay={0.45} className="grid w-full max-w-lg grid-cols-3 gap-4 pt-8">
          <StatBlock value={50} suffix="+" label="Mahsulot" />
          <StatBlock value={11} suffix="" label="Kategoriya" />
          <StatBlock value={24} suffix="/7" label="Qo'llab-quvvatlash" />
        </BlurFade>
      </div>
    </section>
  );
}

function StatBlock({ value, suffix, label }: { value: number; suffix: string; label: string }) {
  return (
    <div className="flex flex-col items-center gap-0.5">
      <span className="text-2xl font-extrabold tabular-nums sm:text-3xl">
        <NumberTicker value={value} suffix={suffix} />
      </span>
      <span className="text-xs text-muted-foreground">{label}</span>
    </div>
  );
}

import { NumberTicker } from "@/components/magicui/number-ticker";
import { BlurFade } from "@/components/magicui/blur-fade";

const STATS = [
  { value: 12000, suffix: "+", label: "Mamnun mijozlar" },
  { value: 50, suffix: "+", label: "Premium mahsulotlar" },
  { value: 98, suffix: "%", label: "Ijobiy sharhlar" },
  { value: 24, suffix: "/7", label: "Qo'llab-quvvatlash" },
];

export function StatsSection() {
  return (
    <section className="border-y border-border bg-foreground text-background">
      <div className="container grid grid-cols-2 gap-8 py-14 sm:grid-cols-4 sm:py-16">
        {STATS.map((stat, i) => (
          <BlurFade key={stat.label} delay={i * 0.1} className="flex flex-col items-center gap-1 text-center">
            <span className="text-3xl font-extrabold tabular-nums sm:text-4xl">
              <NumberTicker value={stat.value} suffix={stat.suffix} />
            </span>
            <span className="text-xs text-background/70 sm:text-sm">{stat.label}</span>
          </BlurFade>
        ))}
      </div>
    </section>
  );
}

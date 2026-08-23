import { Marquee } from "@/components/magicui/marquee";
import { SectionHeading } from "@/components/shared/section-heading";

const BRANDS = [
  "Samsung",
  "LG",
  "Bosch",
  "Artel",
  "Shivaki",
  "Philips",
  "Tefal",
  "Xiaomi",
  "Midea",
  "Beko",
  "Ariston",
  "Braun",
];

export function BrandsMarquee() {
  return (
    <section className="py-14 sm:py-20">
      <div className="container">
        <SectionHeading eyebrow="Hamkorlar" title="Dunyoning yetakchi brendlari" align="center" className="mb-8" />
      </div>
      <div className="relative mask-fade-x">
        <Marquee pauseOnHover className="[--duration:40s]">
          {BRANDS.map((brand) => (
            <span
              key={brand}
              className="mx-2 flex h-16 min-w-[10rem] items-center justify-center rounded-2xl border border-border bg-card px-8 text-lg font-bold text-muted-foreground/70 transition-colors hover:text-foreground"
            >
              {brand}
            </span>
          ))}
        </Marquee>
      </div>
    </section>
  );
}

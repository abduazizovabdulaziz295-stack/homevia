import { Truck, ShieldCheck, RotateCcw, HeadphonesIcon } from "lucide-react";
import { BentoGrid, BentoCard } from "@/components/magicui/bento-grid";
import { SectionHeading } from "@/components/shared/section-heading";
import { DotPattern } from "@/components/magicui/dot-pattern";
import { BorderBeam } from "@/components/magicui/border-beam";

const BENEFITS = [
  {
    name: "Tezkor yetkazib berish",
    description: "Toshkent bo'ylab 24 soat ichida, viloyatlarga 2-3 kun ichida yetkazamiz.",
    Icon: Truck,
    className: "sm:col-span-2",
  },
  {
    name: "Rasmiy kafolat",
    description: "Barcha mahsulotlarga 12-36 oygacha rasmiy kafolat beriladi.",
    Icon: ShieldCheck,
    className: "sm:col-span-1",
    beam: true,
  },
  {
    name: "Qaytarish kafolati",
    description: "14 kun ichida sababsiz qaytarish yoki almashtirish imkoniyati.",
    Icon: RotateCcw,
    className: "sm:col-span-1",
  },
  {
    name: "24/7 qo'llab-quvvatlash",
    description: "Telegram va telefon orqali har doim aloqada bo'ling — savollaringizga tezkor javob olasiz.",
    Icon: HeadphonesIcon,
    className: "sm:col-span-2",
  },
];

export function Benefits() {
  return (
    <section className="container py-14 sm:py-20">
      <SectionHeading eyebrow="Nega aynan biz" title="Xarid qilish uchun mukammal joy" />
      <BentoGrid className="mt-8 auto-rows-[14rem] sm:grid-cols-3">
        {BENEFITS.map((b) => (
          <BentoCard
            key={b.name}
            name={b.name}
            description={b.description}
            Icon={b.Icon}
            className={b.className}
            background={
              <>
                <DotPattern className="opacity-40" />
                {b.beam && <BorderBeam size={120} duration={6} />}
              </>
            }
          />
        ))}
      </BentoGrid>
    </section>
  );
}

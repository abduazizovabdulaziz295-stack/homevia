import type { Metadata } from "next";
import { Truck, ShieldCheck, Headphones, Award, MapPin, Clock, Phone, Send, Mail } from "lucide-react";
import { serverGet } from "@/lib/api-server";
import { StoreSettings } from "@/types";
import { SectionHeading } from "@/components/shared/section-heading";
import { BentoGrid, BentoCard } from "@/components/magicui/bento-grid";
import { NumberTicker } from "@/components/magicui/number-ticker";
import { Marquee } from "@/components/magicui/marquee";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

export const metadata: Metadata = {
  title: "Biz haqimizda",
  description: "HOMEVIA kompaniyasi haqida — afzalliklarimiz, yetkazib berish va kafolat shartlari.",
};

const BRANDS = ["Samsung", "LG", "Bosch", "Artel", "Shivaki", "Philips", "Tefal", "Xiaomi", "Beko", "Ariston"];

const FAQ = [
  {
    q: "Yetkazib berish qancha vaqt oladi?",
    a: "Toshkent shahri bo'ylab 24 soat ichida, viloyatlarga 2-3 ish kuni ichida yetkazib beramiz.",
  },
  {
    q: "Kafolat qanday ishlaydi?",
    a: "Barcha mahsulotlarga rasmiy 12-36 oylik kafolat beriladi. Muammo yuzaga kelsa, bepul ta'mirlash yoki almashtirish xizmatidan foydalanishingiz mumkin.",
  },
  {
    q: "To'lovni qanday amalga oshirsam bo'ladi?",
    a: "Naqd pul, plastik karta orqali yetkazib berilganda yoki tez orada onlayn to'lov orqali to'lashingiz mumkin.",
  },
  {
    q: "Mahsulotni qaytarish mumkinmi?",
    a: "Ha, 14 kun ichida sababsiz qaytarish yoki almashtirish imkoniyati mavjud, agar mahsulot original holatini saqlagan bo'lsa.",
  },
  {
    q: "Telegram orqali kirish xavfsizmi?",
    a: "Ha. Har bir kirish bir martalik login ID va 6 xonali tasdiqlash kodi bilan tekshiriladi, kodlar 5 daqiqadan so'ng amal qilmay qoladi va faqat bir marta ishlatiladi.",
  },
];

export default async function AboutPage() {
  const settings = await serverGet<StoreSettings>("/settings");

  return (
    <div>
      <section className="border-b border-border bg-secondary/30 py-16 sm:py-24">
        <div className="container flex flex-col items-center gap-4 text-center">
          <span className="text-xs font-semibold uppercase tracking-widest text-primary">Biz haqimizda</span>
          <h1 className="max-w-2xl text-balance text-3xl font-extrabold tracking-tight sm:text-4xl">
            {settings?.storeName ?? "HOMEVIA"} — uyingiz uchun ishonchli texnika hamkori
          </h1>
          <p className="max-w-xl text-balance text-muted-foreground">
            2020-yildan beri O&apos;zbekiston bo&apos;ylab mijozlarimizga premium maishiy texnikani qulay narxlarda,
            rasmiy kafolat bilan yetkazib beramiz.
          </p>
        </div>
      </section>

      <section className="container py-16">
        <div className="grid grid-cols-2 gap-8 sm:grid-cols-4">
          <Stat value={12000} suffix="+" label="Mamnun mijoz" />
          <Stat value={50} suffix="+" label="Mahsulot turi" />
          <Stat value={11} suffix="" label="Kategoriya" />
          <Stat value={6} suffix="" label="Yil tajriba" />
        </div>
      </section>

      <section className="container pb-16">
        <SectionHeading eyebrow="Afzalliklarimiz" title="Nega aynan HOMEVIA?" />
        <BentoGrid className="mt-8 auto-rows-[13rem] sm:grid-cols-4">
          <BentoCard name="Tezkor yetkazish" description="24 soat ichida eshigingizgacha" Icon={Truck} className="sm:col-span-2" background={<div />} />
          <BentoCard name="Rasmiy kafolat" description="12-36 oygacha kafolat" Icon={ShieldCheck} className="sm:col-span-1" background={<div />} />
          <BentoCard name="24/7 yordam" description="Har doim aloqadamiz" Icon={Headphones} className="sm:col-span-1" background={<div />} />
          <BentoCard name="Original mahsulotlar" description="Faqat rasmiy distribyutorlardan" Icon={Award} className="sm:col-span-4 sm:auto-rows-[8rem]" background={<div />} />
        </BentoGrid>
      </section>

      <section className="border-y border-border py-12">
        <div className="container mb-8">
          <SectionHeading eyebrow="Hamkorlarimiz" title="Ishonchli brendlar" align="center" />
        </div>
        <div className="mask-fade-x">
          <Marquee pauseOnHover>
            {BRANDS.map((brand) => (
              <span key={brand} className="mx-2 flex h-14 min-w-[9rem] items-center justify-center rounded-xl border border-border bg-card px-6 font-bold text-muted-foreground/70">
                {brand}
              </span>
            ))}
          </Marquee>
        </div>
      </section>

      <section id="faq" className="container py-16">
        <SectionHeading eyebrow="Savollar" title="Ko'p so'raladigan savollar" align="center" />
        <div className="mx-auto mt-8 max-w-2xl">
          <Accordion type="single" collapsible>
            {FAQ.map((item, i) => (
              <AccordionItem key={i} value={`item-${i}`}>
                <AccordionTrigger>{item.q}</AccordionTrigger>
                <AccordionContent>{item.a}</AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </div>
      </section>

      <section className="border-t border-border bg-secondary/30 py-16">
        <div className="container grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          <ContactInfo icon={Phone} label="Telefon" value={settings?.phone ?? "+998 71 200 00 00"} />
          <ContactInfo icon={Mail} label="Email" value={settings?.email ?? "info@homevia.uz"} />
          <ContactInfo icon={Send} label="Telegram" value={settings?.telegram ?? "@homevia_uz"} />
          <ContactInfo icon={MapPin} label="Manzil" value={settings?.address ?? "Toshkent sh., Chilonzor tumani"} />
        </div>
        <div className="container mt-6">
          <ContactInfo icon={Clock} label="Ish vaqti" value={settings?.workingHours ?? "Har kuni 09:00 – 21:00"} />
        </div>
      </section>
    </div>
  );
}

function Stat({ value, suffix, label }: { value: number; suffix: string; label: string }) {
  return (
    <div className="flex flex-col items-center gap-1 text-center">
      <span className="text-2xl font-extrabold sm:text-3xl">
        <NumberTicker value={value} suffix={suffix} />
      </span>
      <span className="text-xs text-muted-foreground">{label}</span>
    </div>
  );
}

function ContactInfo({ icon: Icon, label, value }: { icon: React.ElementType; label: string; value: string }) {
  return (
    <div className="flex items-center gap-3 rounded-2xl border border-border bg-card p-5">
      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-primary/10">
        <Icon className="h-5 w-5 text-primary" />
      </div>
      <div>
        <p className="text-xs text-muted-foreground">{label}</p>
        <p className="text-sm font-semibold">{value}</p>
      </div>
    </div>
  );
}

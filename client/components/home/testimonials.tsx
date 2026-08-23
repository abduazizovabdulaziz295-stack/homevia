import { Star } from "lucide-react";
import { SectionHeading } from "@/components/shared/section-heading";
import { MagicCard } from "@/components/magicui/magic-card";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { BlurFade } from "@/components/magicui/blur-fade";

const TESTIMONIALS = [
  {
    name: "Aziz Karimov",
    role: "Toshkent",
    text: "Muzlatgichni buyurtma qildim, ertasiga yetkazib berishdi. Sifat kutganimdan ham yaxshi chiqdi, albatta tavsiya qilaman!",
    rating: 5,
  },
  {
    name: "Malika Yusupova",
    role: "Samarqand",
    text: "Telegram orqali kirish juda qulay ekan — parol eslab yurishning hojati yo'q. Buyurtma holatini ham botdan kuzatib bordim.",
    rating: 5,
  },
  {
    name: "Jasur Toshmatov",
    role: "Buxoro",
    text: "Narxlar bozordagidan arzon, sifat esa rasmiy do'konlardagidek. Kir yuvish mashinasi bilan juda mamnunman.",
    rating: 5,
  },
];

export function Testimonials() {
  return (
    <section className="container py-14 sm:py-20">
      <SectionHeading eyebrow="Mijozlar fikri" title="Bizga ishonishadi" align="center" />
      <div className="mt-10 grid gap-5 sm:grid-cols-3">
        {TESTIMONIALS.map((t, i) => (
          <BlurFade key={t.name} delay={i * 0.1}>
            <MagicCard className="h-full p-6">
              <div className="flex gap-0.5 text-amber-400">
                {Array.from({ length: t.rating }).map((_, idx) => (
                  <Star key={idx} className="h-4 w-4 fill-current" />
                ))}
              </div>
              <p className="mt-4 text-sm leading-relaxed text-muted-foreground">&ldquo;{t.text}&rdquo;</p>
              <div className="mt-6 flex items-center gap-3">
                <Avatar>
                  <AvatarFallback>{t.name[0]}</AvatarFallback>
                </Avatar>
                <div>
                  <p className="text-sm font-semibold">{t.name}</p>
                  <p className="text-xs text-muted-foreground">{t.role}</p>
                </div>
              </div>
            </MagicCard>
          </BlurFade>
        ))}
      </div>
    </section>
  );
}

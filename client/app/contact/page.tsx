"use client";

import { Phone, Send, MapPin, Clock, Instagram, MessageCircle, Mail } from "lucide-react";
import { useStoreSettings } from "@/hooks/use-settings";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { SectionHeading } from "@/components/shared/section-heading";
import { Skeleton } from "@/components/ui/skeleton";

export default function ContactPage() {
  const { data: settings, isLoading } = useStoreSettings();
  const telegramHandle = (settings?.telegram ?? "@homevia_uz").replace("@", "");
  const address = settings?.address ?? "Toshkent sh., Chilonzor tumani";
  const mapSrc =
    settings?.mapEmbedUrl ||
    `https://maps.google.com/maps?q=${encodeURIComponent(address)}&t=&z=14&ie=UTF8&iwloc=&output=embed`;

  return (
    <div className="container py-8 sm:py-12">
      <SectionHeading eyebrow="Aloqa" title="Biz bilan bog'laning" description="Savollaringiz bo'lsa, quyidagi kanallar orqali murojaat qiling" />

      <div className="mt-10 grid gap-8 lg:grid-cols-[1fr_1.1fr]">
        <div className="flex flex-col gap-4">
          {isLoading ? (
            Array.from({ length: 5 }).map((_, i) => <Skeleton key={i} className="h-20 rounded-2xl" />)
          ) : (
            <>
              <ContactCard icon={Phone} label="Telefon" value={settings?.phone ?? "+998 71 200 00 00"} href={`tel:${settings?.phone?.replace(/\s/g, "")}`} />
              <ContactCard icon={Mail} label="Email" value={settings?.email ?? "info@homevia.uz"} href={`mailto:${settings?.email}`} />
              <ContactCard icon={Send} label="Telegram" value={settings?.telegram ?? "@homevia_uz"} href={`https://t.me/${telegramHandle}`} />
              <ContactCard icon={MapPin} label="Manzil" value={address} />
              <ContactCard icon={Clock} label="Ish vaqti" value={settings?.workingHours ?? "Har kuni 09:00 – 21:00"} />
              {settings?.instagram && <ContactCard icon={Instagram} label="Instagram" value={settings.instagram} href={`https://instagram.com/${settings.instagram.replace("@", "")}`} />}
            </>
          )}

          <Card className="mt-2 bg-primary text-primary-foreground">
            <CardContent className="flex flex-col items-start gap-3 p-6">
              <MessageCircle className="h-8 w-8" />
              <p className="font-semibold">Tezkor javob kerakmi?</p>
              <p className="text-sm text-primary-foreground/80">
                Telegram botimiz orqali to&apos;g&apos;ridan-to&apos;g&apos;ri yozing — o&apos;rtacha javob vaqti 5 daqiqa.
              </p>
              <Button variant="secondary" asChild>
                <a href={`https://t.me/${telegramHandle}`} target="_blank" rel="noreferrer">
                  <Send className="h-4 w-4" /> Telegram orqali yozish
                </a>
              </Button>
            </CardContent>
          </Card>
        </div>

        <div className="min-h-[24rem] overflow-hidden rounded-2xl border border-border">
          <iframe
            title="HOMEVIA manzili"
            src={mapSrc}
            className="h-full min-h-[24rem] w-full"
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
          />
        </div>
      </div>
    </div>
  );
}

function ContactCard({
  icon: Icon,
  label,
  value,
  href,
}: {
  icon: React.ElementType;
  label: string;
  value: string;
  href?: string;
}) {
  const content = (
    <div className="flex items-center gap-4 rounded-2xl border border-border bg-card p-5 transition-colors hover:border-primary/40">
      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-primary/10">
        <Icon className="h-5 w-5 text-primary" />
      </div>
      <div className="min-w-0">
        <p className="text-xs text-muted-foreground">{label}</p>
        <p className="truncate text-sm font-semibold">{value}</p>
      </div>
    </div>
  );

  if (href) {
    return (
      <a href={href} target={href.startsWith("http") ? "_blank" : undefined} rel="noreferrer">
        {content}
      </a>
    );
  }
  return content;
}

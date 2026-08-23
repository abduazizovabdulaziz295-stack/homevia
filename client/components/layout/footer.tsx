"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Send, Instagram, Phone, MapPin, Clock } from "lucide-react";
import { useStoreSettings } from "@/hooks/use-settings";
import { useCategories } from "@/hooks/use-categories";

export function Footer() {
  const pathname = usePathname();
  const { data: settings } = useStoreSettings();
  const { data: categories } = useCategories();

  if (pathname?.startsWith("/admin")) return null;

  const storeName = settings?.storeName ?? "HOMEVIA";

  return (
    <footer className="border-t border-border bg-secondary/40">
      <div className="container grid grid-cols-2 gap-x-6 gap-y-10 py-14 sm:grid-cols-2 lg:grid-cols-5 lg:gap-8">
        <div className="col-span-2 lg:col-span-2">
          <Link href="/" className="font-display text-xl font-extrabold tracking-tight">
            HOME<span className="text-primary">VIA</span>
          </Link>
          <p className="mt-4 max-w-xs text-sm leading-relaxed text-muted-foreground">
            Uy uchun kerakli barcha texnika — bir joyda. Premium sifat, ishonchli kafolat va tezkor yetkazib berish.
          </p>
          <div className="mt-5 flex flex-col gap-2 text-sm text-muted-foreground">
            <span className="flex items-center gap-2">
              <Phone className="h-4 w-4 text-primary" /> {settings?.phone ?? "+998 71 200 00 00"}
            </span>
            <span className="flex items-center gap-2">
              <MapPin className="h-4 w-4 text-primary" /> {settings?.address ?? "Toshkent sh., Chilonzor tumani"}
            </span>
            <span className="flex items-center gap-2">
              <Clock className="h-4 w-4 text-primary" /> {settings?.workingHours ?? "Har kuni 09:00 – 21:00"}
            </span>
          </div>
          <div className="mt-5 flex items-center gap-3">
            <a
              href={`https://t.me/${(settings?.telegram ?? "@homevia_uz").replace("@", "")}`}
              target="_blank"
              rel="noreferrer"
              className="flex h-10 w-10 items-center justify-center rounded-full bg-background text-foreground transition-colors hover:bg-primary hover:text-primary-foreground"
              aria-label="Telegram"
            >
              <Send className="h-4 w-4" />
            </a>
            <a
              href={`https://instagram.com/${(settings?.instagram ?? "@homevia.uz").replace("@", "")}`}
              target="_blank"
              rel="noreferrer"
              className="flex h-10 w-10 items-center justify-center rounded-full bg-background text-foreground transition-colors hover:bg-primary hover:text-primary-foreground"
              aria-label="Instagram"
            >
              <Instagram className="h-4 w-4" />
            </a>
          </div>
        </div>

        <div>
          <h4 className="text-sm font-semibold">Kompaniya</h4>
          <ul className="mt-4 space-y-2.5 text-sm text-muted-foreground">
            <li><Link href="/about" className="hover:text-foreground">Biz haqimizda</Link></li>
            <li><Link href="/contact" className="hover:text-foreground">Aloqa</Link></li>
            <li><Link href="/products" className="hover:text-foreground">Mahsulotlar</Link></li>
            <li><Link href="/categories" className="hover:text-foreground">Kategoriyalar</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="text-sm font-semibold">Yordam</h4>
          <ul className="mt-4 space-y-2.5 text-sm text-muted-foreground">
            <li><Link href="/contact" className="hover:text-foreground">Yetkazib berish</Link></li>
            <li><Link href="/about#faq" className="hover:text-foreground">Kafolat</Link></li>
            <li><Link href="/about#faq" className="hover:text-foreground">Ko&apos;p so&apos;raladigan savollar</Link></li>
            <li><Link href="/profile/orders" className="hover:text-foreground">Buyurtmam qayerda?</Link></li>
          </ul>
        </div>

        <div className="col-span-2 sm:col-span-1">
          <h4 className="text-sm font-semibold">Kategoriyalar</h4>
          <ul className="mt-4 space-y-2.5 text-sm text-muted-foreground">
            {(categories ?? []).slice(0, 5).map((c) => (
              <li key={c._id}>
                <Link href={`/categories/${c.slug}`} className="hover:text-foreground">
                  {c.name}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="border-t border-border py-6">
        <div className="container flex flex-col items-center justify-between gap-3 text-xs text-muted-foreground sm:flex-row">
          <p>© {new Date().getFullYear()} {storeName}. Barcha huquqlar himoyalangan.</p>
          <p>Ishlab chiqildi O&apos;zbekistonda</p>
        </div>
      </div>
    </footer>
  );
}

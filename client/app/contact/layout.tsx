import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Aloqa",
  description: "HOMEVIA bilan bog'laning — telefon, Telegram, manzil va ish vaqti ma'lumotlari.",
};

export default function ContactLayout({ children }: { children: React.ReactNode }) {
  return children;
}

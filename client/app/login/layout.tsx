import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Kirish",
  description: "Telegram orqali HOMEVIA hisobingizga kiring.",
};

export default function LoginLayout({ children }: { children: React.ReactNode }) {
  return children;
}

import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { ThemeProvider } from "@/providers/theme-provider";
import { QueryProvider } from "@/providers/query-provider";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { MobileBottomNav } from "@/components/layout/mobile-bottom-nav";
import { CartDrawer } from "@/components/cart/cart-drawer";
import { TelegramLoginDialog } from "@/components/auth/telegram-login-dialog";
import { Toaster } from "@/components/ui/sonner";

const inter = Inter({ subsets: ["latin"], variable: "--font-sans", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"),
  title: { default: "HOMEVIA — Premium maishiy texnika do'koni", template: "%s | HOMEVIA" },
  description:
    "Uy uchun kerakli barcha texnika — bir joyda. Muzlatgichlar, kir yuvish mashinalari, televizorlar va boshqa premium maishiy texnika HOMEVIA'da.",
  keywords: ["maishiy texnika", "elektronika", "HOMEVIA", "Toshkent", "texnika do'koni"],
  openGraph: {
    title: "HOMEVIA — Premium maishiy texnika do'koni",
    description: "Uy uchun kerakli barcha texnika — bir joyda.",
    type: "website",
    locale: "uz_UZ",
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="uz" suppressHydrationWarning>
      <body className={`${inter.variable} font-sans`}>
        <ThemeProvider attribute="class" defaultTheme="system" enableSystem disableTransitionOnChange>
          <QueryProvider>
            <div className="relative flex min-h-screen flex-col">
              <Navbar />
              <main className="flex-1 pb-16 md:pb-0">{children}</main>
              <Footer />
            </div>
            <MobileBottomNav />
            <CartDrawer />
            <TelegramLoginDialog />
            <Toaster />
          </QueryProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}

import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Buyurtmani rasmiylashtirish",
  description: "Yetkazib berish va to'lov ma'lumotlarini kiriting.",
  robots: { index: false },
};

export default function CheckoutLayout({ children }: { children: React.ReactNode }) {
  return children;
}

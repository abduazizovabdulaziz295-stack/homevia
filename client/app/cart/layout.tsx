import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Savat",
  description: "Savatingizdagi mahsulotlarni ko'ring va buyurtmani rasmiylashtiring.",
  robots: { index: false },
};

export default function CartLayout({ children }: { children: React.ReactNode }) {
  return children;
}

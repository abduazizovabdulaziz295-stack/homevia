import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Mahsulotlar",
  description: "HOMEVIA katalogidagi barcha maishiy texnika mahsulotlari — muzlatgichlar, televizorlar, kir yuvish mashinalari va boshqalar.",
  openGraph: {
    title: "Mahsulotlar | HOMEVIA",
    description: "HOMEVIA katalogidagi barcha maishiy texnika mahsulotlari.",
  },
};

export default function ProductsLayout({ children }: { children: React.ReactNode }) {
  return children;
}

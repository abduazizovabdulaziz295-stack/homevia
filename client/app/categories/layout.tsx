import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Kategoriyalar",
  description: "HOMEVIA'dagi barcha maishiy texnika kategoriyalari — muzlatgichlar, televizorlar, konditsionerlar va boshqa 11 ta bo'lim.",
};

export default function CategoriesLayout({ children }: { children: React.ReactNode }) {
  return children;
}

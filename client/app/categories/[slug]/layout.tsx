import type { Metadata } from "next";
import { serverGet } from "@/lib/api-server";
import { Category } from "@/types";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const category = await serverGet<Category>(`/categories/${slug}`);
  if (!category) return { title: "Kategoriya" };

  return {
    title: category.name,
    description: category.description || `${category.name} — HOMEVIA'da eng sifatli mahsulotlar.`,
  };
}

export default function CategoryLayout({ children }: { children: React.ReactNode }) {
  return children;
}

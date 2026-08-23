import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { serverGet } from "@/lib/api-server";
import { Product } from "@/types";
import { ProductDetail } from "@/components/products/product-detail";
import { formatCurrency } from "@/lib/utils";

interface PageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const product = await serverGet<Product>(`/products/${slug}`);
  if (!product) return { title: "Mahsulot topilmadi" };

  return {
    title: product.name,
    description: product.description?.slice(0, 160) || `${product.name} — ${formatCurrency(product.price)}`,
    openGraph: {
      title: product.name,
      description: product.description?.slice(0, 160),
      images: product.images[0] ? [{ url: product.images[0].url }] : undefined,
    },
  };
}

export default async function ProductDetailPage({ params }: PageProps) {
  const { slug } = await params;
  const product = await serverGet<Product>(`/products/${slug}`);

  if (!product) notFound();

  return <ProductDetail product={product} />;
}

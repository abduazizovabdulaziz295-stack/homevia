"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { ProductFilters, useProducts } from "@/hooks/use-products";
import { ProductCard } from "@/components/products/product-card";
import { ProductGridSkeleton } from "@/components/products/product-skeleton";
import { SectionHeading } from "@/components/shared/section-heading";
import { Button } from "@/components/ui/button";
import { BlurFade } from "@/components/magicui/blur-fade";

export function ProductsSection({
  eyebrow,
  title,
  description,
  filters,
  viewAllHref = "/products",
}: {
  eyebrow: string;
  title: string;
  description?: string;
  filters: ProductFilters;
  viewAllHref?: string;
}) {
  const { data, isLoading } = useProducts(filters);

  if (!isLoading && (!data || data.items.length === 0)) return null;

  return (
    <section className="container py-14 sm:py-20">
      <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
        <SectionHeading eyebrow={eyebrow} title={title} description={description} />
        <Button variant="ghost" asChild className="shrink-0">
          <Link href={viewAllHref}>
            Barchasini ko&apos;rish <ArrowRight className="h-4 w-4" />
          </Link>
        </Button>
      </div>

      <div className="mt-8">
        {isLoading ? (
          <ProductGridSkeleton />
        ) : (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
            {data!.items.map((product, i) => (
              <BlurFade key={product._id} delay={i * 0.05}>
                <ProductCard product={product} />
              </BlurFade>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

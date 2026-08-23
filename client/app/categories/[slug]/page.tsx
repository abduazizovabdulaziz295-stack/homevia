"use client";

import * as React from "react";
import { use } from "react";
import Image from "next/image";
import { PackageSearch } from "lucide-react";
import { useCategory } from "@/hooks/use-categories";
import { useProducts } from "@/hooks/use-products";
import { useMounted } from "@/hooks/use-mounted";
import { ProductCard } from "@/components/products/product-card";
import { ProductGridSkeleton } from "@/components/products/product-skeleton";
import { EmptyState } from "@/components/shared/empty-state";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { notFound } from "next/navigation";

const SORT_OPTIONS = [
  { value: "newest", label: "Yangi qo'shilganlar" },
  { value: "popular", label: "Ommabop" },
  { value: "price_asc", label: "Narx: pastdan yuqoriga" },
  { value: "price_desc", label: "Narx: yuqoridan pastga" },
  { value: "rating", label: "Reyting bo'yicha" },
] as const;

export default function CategoryDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = use(params);
  const [sort, setSort] = React.useState<(typeof SORT_OPTIONS)[number]["value"]>("newest");

  const mounted = useMounted();
  const { data: category, isLoading: categoryLoading, isError } = useCategory(slug);
  const { data, isLoading } = useProducts({ category: slug, sort, limit: 24 });

  // Force the loading branch until mounted, even if the query already
  // resolved — otherwise a fast local fetch can resolve mid-hydration and
  // cause the server/client trees to mismatch (see hooks/use-mounted.ts).
  const showCategoryLoading = !mounted || categoryLoading;
  const showProductsLoading = !mounted || isLoading;

  if (isError) notFound();

  return (
    <div>
      <div className="relative overflow-hidden border-b border-border bg-secondary/40">
        {category?.image?.url && (
          <Image src={category.image.url} alt={category.name} fill sizes="100vw" className="object-cover opacity-20" />
        )}
        <div className="container relative py-12 sm:py-16">
          {showCategoryLoading ? (
            <Skeleton className="h-9 w-64" />
          ) : (
            <>
              <h1 className="text-2xl font-bold sm:text-3xl">{category?.name}</h1>
              {category?.description && <p className="mt-2 max-w-xl text-sm text-muted-foreground">{category.description}</p>}
              <p className="mt-2 text-sm text-muted-foreground">{category?.productCount ?? 0} ta mahsulot</p>
            </>
          )}
        </div>
      </div>

      <div className="container py-8 sm:py-12">
        <div className="mb-6 flex justify-end">
          <Select value={sort} onValueChange={(v) => setSort(v as typeof sort)}>
            <SelectTrigger className="w-52">
              <SelectValue placeholder="Saralash" />
            </SelectTrigger>
            <SelectContent>
              {SORT_OPTIONS.map((opt) => (
                <SelectItem key={opt.value} value={opt.value}>
                  {opt.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {showProductsLoading ? (
          <ProductGridSkeleton count={12} />
        ) : data?.items.length ? (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 xl:grid-cols-4">
            {data.items.map((product) => (
              <ProductCard key={product._id} product={product} />
            ))}
          </div>
        ) : (
          <EmptyState icon={PackageSearch} title="Bu kategoriyada mahsulot topilmadi" />
        )}
      </div>
    </div>
  );
}

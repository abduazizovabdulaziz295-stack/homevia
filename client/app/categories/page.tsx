"use client";

import Link from "next/link";
import Image from "next/image";
import { useCategories } from "@/hooks/use-categories";
import { Skeleton } from "@/components/ui/skeleton";
import { BlurFade } from "@/components/magicui/blur-fade";

export default function CategoriesPage() {
  const { data: categories, isLoading } = useCategories();

  return (
    <div className="container py-8 sm:py-12">
      <div className="mb-8">
        <h1 className="text-2xl font-bold sm:text-3xl">Barcha kategoriyalar</h1>
        <p className="mt-1 text-sm text-muted-foreground">Kerakli bo&apos;limni tanlab, mahsulotlarni ko&apos;ring</p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {isLoading
          ? Array.from({ length: 6 }).map((_, i) => <Skeleton key={i} className="h-52 rounded-2xl" />)
          : categories?.map((category, i) => (
              <BlurFade key={category._id} delay={i * 0.05}>
                <Link
                  href={`/categories/${category.slug}`}
                  className="group relative flex h-52 flex-col justify-end overflow-hidden rounded-2xl border border-border bg-secondary p-6 transition-all duration-300 hover:-translate-y-1 hover:shadow-xl"
                >
                  {category.image?.url && (
                    <Image
                      src={category.image.url}
                      alt={category.name}
                      fill
                      sizes="(min-width: 1024px) 33vw, 100vw"
                      className="object-cover opacity-40 transition-transform duration-500 group-hover:scale-105 group-hover:opacity-50"
                    />
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-background via-background/40 to-transparent" />
                  <div className="relative z-10">
                    <h3 className="text-lg font-bold">{category.name}</h3>
                    <p className="mt-1 text-sm text-muted-foreground">{category.productCount ?? 0} ta mahsulot</p>
                    {category.description && (
                      <p className="mt-1 line-clamp-1 text-xs text-muted-foreground/80">{category.description}</p>
                    )}
                  </div>
                </Link>
              </BlurFade>
            ))}
      </div>
    </div>
  );
}

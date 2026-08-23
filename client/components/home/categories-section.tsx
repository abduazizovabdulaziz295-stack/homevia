"use client";

import Link from "next/link";
import Image from "next/image";
import { useCategories } from "@/hooks/use-categories";
import { SectionHeading } from "@/components/shared/section-heading";
import { BlurFade } from "@/components/magicui/blur-fade";
import { Skeleton } from "@/components/ui/skeleton";

export function CategoriesSection() {
  const { data: categories, isLoading } = useCategories();

  return (
    <section className="border-y border-border bg-secondary/30">
      <div className="container py-14 sm:py-20">
        <SectionHeading
          eyebrow="Kategoriyalar"
          title="Kerakli bo'limni tanlang"
          description="Har bir kategoriyada eng sifatli brendlarning mahsulotlari"
        />

        <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
          {isLoading
            ? Array.from({ length: 6 }).map((_, i) => <Skeleton key={i} className="aspect-square rounded-2xl" />)
            : categories?.map((category, i) => (
                <BlurFade key={category._id} delay={i * 0.05}>
                  <Link
                    href={`/categories/${category.slug}`}
                    className="group relative flex aspect-square flex-col items-center justify-center gap-2 overflow-hidden rounded-2xl border border-border bg-card p-4 text-center transition-all duration-300 hover:-translate-y-1 hover:shadow-lg"
                  >
                    <div className="relative h-16 w-16 overflow-hidden rounded-xl bg-secondary sm:h-20 sm:w-20">
                      {category.image?.url && (
                        <Image src={category.image.url} alt={category.name} fill sizes="80px" className="object-cover" />
                      )}
                    </div>
                    <span className="text-xs font-semibold leading-tight sm:text-sm">{category.name}</span>
                    <span className="text-[11px] text-muted-foreground">{category.productCount ?? 0} ta mahsulot</span>
                  </Link>
                </BlurFade>
              ))}
        </div>
      </div>
    </section>
  );
}

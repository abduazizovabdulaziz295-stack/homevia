"use client";

import * as React from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { SlidersHorizontal, PackageSearch } from "lucide-react";
import { useProducts } from "@/hooks/use-products";
import { ProductCard } from "@/components/products/product-card";
import { ProductGridSkeleton } from "@/components/products/product-skeleton";
import { ProductFiltersPanel, FilterState } from "@/components/products/product-filters";
import { EmptyState } from "@/components/shared/empty-state";
import { useMounted } from "@/hooks/use-mounted";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";

const SORT_OPTIONS = [
  { value: "newest", label: "Yangi qo'shilganlar" },
  { value: "popular", label: "Ommabop" },
  { value: "price_asc", label: "Narx: pastdan yuqoriga" },
  { value: "price_desc", label: "Narx: yuqoridan pastga" },
  { value: "rating", label: "Reyting bo'yicha" },
] as const;

export default function ProductsPage() {
  return (
    <React.Suspense fallback={<ProductsPageFallback />}>
      <ProductsPageContent />
    </React.Suspense>
  );
}

function ProductsPageFallback() {
  return (
    <div className="container py-8 sm:py-12">
      <ProductGridSkeleton count={12} />
    </div>
  );
}

function ProductsPageContent() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [page, setPage] = React.useState(1);
  const [filters, setFilters] = React.useState<FilterState>({
    category: searchParams.get("category") ?? undefined,
    discount: searchParams.get("discount") === "true" || undefined,
  });
  const [sort, setSort] = React.useState<(typeof SORT_OPTIONS)[number]["value"]>(
    (searchParams.get("sort") as never) ?? "newest"
  );
  const search = searchParams.get("search") ?? undefined;

  React.useEffect(() => setPage(1), [filters, sort, search]);

  const { data, isLoading } = useProducts({ ...filters, sort, search, page, limit: 24 });
  const mounted = useMounted();
  // See hooks/use-mounted.ts — forces the loading branch until mounted so a
  // fast local fetch resolving mid-hydration can't mismatch server/client trees.
  const showLoading = !mounted || isLoading;

  function updateFilters(next: FilterState) {
    setFilters(next);
    const params = new URLSearchParams(searchParams.toString());
    next.category ? params.set("category", next.category) : params.delete("category");
    router.replace(`/products?${params.toString()}`, { scroll: false });
  }

  return (
    <div className="container py-8 sm:py-12">
      <div className="mb-8 flex flex-col gap-2">
        <h1 className="text-2xl font-bold sm:text-3xl">
          {search ? `"${search}" bo'yicha natijalar` : "Barcha mahsulotlar"}
        </h1>
        <p className="text-sm text-muted-foreground">
          {mounted ? `${data?.meta?.total ?? 0} ta mahsulot topildi` : " "}
        </p>
      </div>

      <div className="grid gap-8 lg:grid-cols-[260px_1fr]">
        <aside className="hidden lg:block">
          <div className="sticky top-24 rounded-2xl border border-border bg-card p-5">
            <ProductFiltersPanel value={filters} onChange={updateFilters} />
          </div>
        </aside>

        <div>
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
            <Sheet>
              <SheetTrigger asChild>
                <Button variant="outline" size="sm" className="lg:hidden">
                  <SlidersHorizontal className="h-4 w-4" /> Filtrlar
                </Button>
              </SheetTrigger>
              <SheetContent side="left" className="w-4/5 overflow-y-auto sm:max-w-xs">
                <SheetHeader>
                  <SheetTitle>Filtrlar</SheetTitle>
                </SheetHeader>
                <div className="mt-6">
                  <ProductFiltersPanel value={filters} onChange={updateFilters} />
                </div>
              </SheetContent>
            </Sheet>

            <div className="ml-auto min-w-0">
              <Select value={sort} onValueChange={(v) => setSort(v as typeof sort)}>
                <SelectTrigger className="w-44 sm:w-52">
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
          </div>

          {showLoading ? (
            <ProductGridSkeleton count={12} />
          ) : data?.items.length ? (
            <>
              <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 xl:grid-cols-4">
                {data.items.map((product) => (
                  <ProductCard key={product._id} product={product} />
                ))}
              </div>

              {data.meta && data.meta.totalPages > 1 && (
                <div className="mt-10 flex items-center justify-center gap-2">
                  {Array.from({ length: data.meta.totalPages }).map((_, i) => (
                    <Button
                      key={i}
                      variant={page === i + 1 ? "default" : "outline"}
                      size="icon"
                      onClick={() => {
                        setPage(i + 1);
                        window.scrollTo({ top: 0, behavior: "smooth" });
                      }}
                    >
                      {i + 1}
                    </Button>
                  ))}
                </div>
              )}
            </>
          ) : (
            <EmptyState
              icon={PackageSearch}
              title="Mahsulot topilmadi"
              description="Filtrlarni o'zgartirib qayta urinib ko'ring"
              action={
                <Button variant="outline" onClick={() => updateFilters({})}>
                  Filtrlarni tozalash
                </Button>
              }
            />
          )}
        </div>
      </div>
    </div>
  );
}

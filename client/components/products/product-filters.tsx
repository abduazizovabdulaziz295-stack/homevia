"use client";

import * as React from "react";
import { useCategories } from "@/hooks/use-categories";
import { useMounted } from "@/hooks/use-mounted";
import { Checkbox } from "@/components/ui/checkbox";
import { Slider } from "@/components/ui/slider";
import { Separator } from "@/components/ui/separator";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { formatCurrency } from "@/lib/utils";

export interface FilterState {
  category?: string;
  brand?: string;
  minPrice?: number;
  maxPrice?: number;
  inStock?: boolean;
  discount?: boolean;
}

const BRANDS = [
  "Samsung",
  "LG",
  "Bosch",
  "Artel",
  "Shivaki",
  "Philips",
  "Tefal",
  "Xiaomi",
  "Beko",
  "Midea",
  "Ariston",
  "Braun",
  "TCL",
  "Gree",
  "Karcher",
];

const MAX_PRICE = 15_000_000;

export function ProductFiltersPanel({
  value,
  onChange,
}: {
  value: FilterState;
  onChange: (next: FilterState) => void;
}) {
  const { data: categories } = useCategories();
  const mounted = useMounted();
  const priceRange: [number, number] = [value.minPrice ?? 0, value.maxPrice ?? MAX_PRICE];

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h3 className="mb-3 text-sm font-semibold">Kategoriya</h3>
        <div className="flex flex-col gap-2.5">
          {!mounted ? (
            Array.from({ length: 5 }).map((_, i) => <Skeleton key={i} className="h-5 w-full" />)
          ) : (
            categories?.map((c) => (
              <label key={c._id} className="flex cursor-pointer items-center gap-2.5 text-sm">
                <Checkbox
                  checked={value.category === c.slug}
                  onCheckedChange={(checked) => onChange({ ...value, category: checked ? c.slug : undefined })}
                />
                <span className="flex-1 text-muted-foreground">{c.name}</span>
                <span className="text-xs text-muted-foreground/70">{c.productCount}</span>
              </label>
            ))
          )}
        </div>
      </div>

      <Separator />

      <div>
        <h3 className="mb-3 text-sm font-semibold">Narx oralig&apos;i</h3>
        <Slider
          min={0}
          max={MAX_PRICE}
          step={100000}
          value={priceRange}
          onValueChange={([min, max]) => onChange({ ...value, minPrice: min, maxPrice: max })}
        />
        <div className="mt-2 flex justify-between text-xs text-muted-foreground">
          <span>{formatCurrency(priceRange[0])}</span>
          <span>{formatCurrency(priceRange[1])}</span>
        </div>
      </div>

      <Separator />

      <div>
        <h3 className="mb-3 text-sm font-semibold">Brend</h3>
        <div className="flex max-h-48 flex-col gap-2.5 overflow-y-auto pr-1">
          {BRANDS.map((brand) => (
            <label key={brand} className="flex cursor-pointer items-center gap-2.5 text-sm">
              <Checkbox
                checked={value.brand === brand}
                onCheckedChange={(checked) => onChange({ ...value, brand: checked ? brand : undefined })}
              />
              <span className="text-muted-foreground">{brand}</span>
            </label>
          ))}
        </div>
      </div>

      <Separator />

      <div className="flex flex-col gap-3">
        <label className="flex cursor-pointer items-center gap-2.5 text-sm">
          <Checkbox
            checked={!!value.inStock}
            onCheckedChange={(checked) => onChange({ ...value, inStock: !!checked })}
          />
          <span className="text-muted-foreground">Faqat mavjud mahsulotlar</span>
        </label>
        <label className="flex cursor-pointer items-center gap-2.5 text-sm">
          <Checkbox
            checked={!!value.discount}
            onCheckedChange={(checked) => onChange({ ...value, discount: !!checked })}
          />
          <span className="text-muted-foreground">Faqat chegirmadagilar</span>
        </label>
      </div>

      <Button variant="outline" size="sm" onClick={() => onChange({})}>
        Filtrlarni tozalash
      </Button>
    </div>
  );
}

"use client";

import * as React from "react";
import Link from "next/link";
import Image from "next/image";
import { Search, X, Loader2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useDebounce } from "@/hooks/use-debounce";
import { useProducts } from "@/hooks/use-products";
import { formatCurrency, cn } from "@/lib/utils";
import { Input } from "@/components/ui/input";

export function SearchBar({ onNavigate }: { onNavigate?: () => void }) {
  const [query, setQuery] = React.useState("");
  const [focused, setFocused] = React.useState(false);
  const debounced = useDebounce(query, 350);
  const router = useRouter();
  const containerRef = React.useRef<HTMLDivElement>(null);

  const { data, isFetching } = useProducts({ search: debounced, limit: 6 });
  const showResults = focused && debounced.length > 1;

  React.useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setFocused(false);
      }
    }
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  function submit() {
    if (!query.trim()) return;
    router.push(`/products?search=${encodeURIComponent(query.trim())}`);
    setFocused(false);
    onNavigate?.();
  }

  return (
    <div ref={containerRef} className="relative w-full">
      <div className="relative">
        <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onFocus={() => setFocused(true)}
          onKeyDown={(e) => e.key === "Enter" && submit()}
          placeholder="Mahsulot qidirish… (masalan: Samsung, TV)"
          className="h-11 rounded-full pl-10 pr-9"
        />
        {query && (
          <button
            onClick={() => setQuery("")}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
            aria-label="Tozalash"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>

      {showResults && (
        <div className="absolute left-0 right-0 top-full z-50 mt-2 max-h-[70vh] overflow-y-auto rounded-2xl border border-border bg-popover p-2 shadow-2xl animate-in fade-in-0 zoom-in-95">
          {isFetching ? (
            <div className="flex items-center justify-center gap-2 py-8 text-sm text-muted-foreground">
              <Loader2 className="h-4 w-4 animate-spin" /> Qidirilmoqda…
            </div>
          ) : data?.items.length ? (
            <>
              {data.items.map((p) => (
                <Link
                  key={p._id}
                  href={`/products/${p.slug}`}
                  onClick={() => {
                    setFocused(false);
                    onNavigate?.();
                  }}
                  className="flex items-center gap-3 rounded-xl p-2.5 transition-colors hover:bg-secondary"
                >
                  <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-lg bg-secondary">
                    {p.images[0] && (
                      <Image src={p.images[0].url} alt={p.name} fill sizes="48px" className="object-cover" />
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium">{p.name}</p>
                    <p className="text-xs text-muted-foreground">{formatCurrency(p.price)}</p>
                  </div>
                </Link>
              ))}
              <button
                onClick={submit}
                className={cn("mt-1 w-full rounded-xl px-2.5 py-2.5 text-center text-sm font-medium text-primary hover:bg-secondary")}
              >
                Barcha natijalarni ko&apos;rish
              </button>
            </>
          ) : (
            <p className="py-8 text-center text-sm text-muted-foreground">Hech narsa topilmadi</p>
          )}
        </div>
      )}
    </div>
  );
}

"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Heart, ShoppingBag, Star, Zap } from "lucide-react";
import { Product } from "@/types";
import { cn, formatCurrency } from "@/lib/utils";
import { useCartStore } from "@/store/cart-store";
import { useIsWishlisted, useToggleWishlist } from "@/hooks/use-wishlist";
import { useUIStore } from "@/store/ui-store";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";

const NEW_WINDOW_DAYS = 14;

function getBadge(product: Product): { label: string; className: string } | null {
  if (product.discount > 0) return { label: `-${product.discount}%`, className: "bg-destructive text-destructive-foreground" };
  if (product.featured) return { label: "🔥 TOP", className: "bg-foreground text-background" };
  const isNew = Date.now() - new Date(product.createdAt).getTime() < NEW_WINDOW_DAYS * 24 * 60 * 60 * 1000;
  if (isNew) return { label: "🆕 YANGI", className: "bg-success text-success-foreground" };
  if (product.popular) return { label: "⭐ BESTSELLER", className: "bg-accent text-accent-foreground" };
  return null;
}

export function ProductCard({ product, className }: { product: Product; className?: string }) {
  const router = useRouter();
  const addItem = useCartStore((s) => s.addItem);
  const setCartOpen = useUIStore((s) => s.setCartOpen);
  const isWishlisted = useIsWishlisted(product._id);
  const toggleWishlist = useToggleWishlist();

  const image = product.images[0]?.url;
  const outOfStock = product.stock <= 0;
  const badge = getBadge(product);
  const lowStock = !outOfStock && product.stock <= 5;

  function addToCart() {
    addItem(
      {
        productId: product._id,
        slug: product.slug,
        name: product.name,
        price: product.price,
        oldPrice: product.oldPrice,
        image: image ?? "",
        stock: product.stock,
      },
      1
    );
  }

  function handleAddToCart(e: React.MouseEvent) {
    e.preventDefault();
    e.stopPropagation();
    if (outOfStock) return;
    addToCart();
    toast.success("Savatga qo'shildi");
    setCartOpen(true);
  }

  function handleQuickBuy(e: React.MouseEvent) {
    e.preventDefault();
    e.stopPropagation();
    if (outOfStock) return;
    addToCart();
    router.push("/checkout");
  }

  function handleToggleWishlist(e: React.MouseEvent) {
    e.preventDefault();
    e.stopPropagation();
    toggleWishlist.mutate({ productId: product._id, isWishlisted });
  }

  return (
    <Link
      href={`/products/${product.slug}`}
      className={cn(
        "group relative flex flex-col overflow-hidden rounded-2xl border border-border bg-card transition-all duration-300 hover:-translate-y-1 hover:shadow-xl",
        className
      )}
    >
      <div className="relative aspect-square overflow-hidden bg-secondary">
        {image ? (
          <Image
            src={image}
            alt={product.name}
            fill
            sizes="(min-width: 1024px) 280px, (min-width: 640px) 45vw, 90vw"
            className="object-cover transition-transform duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full items-center justify-center text-muted-foreground">Rasm yo&apos;q</div>
        )}

        <div className="absolute left-3 top-3 flex flex-col gap-1.5">
          {badge && <Badge className={cn("border-transparent", badge.className)}>{badge.label}</Badge>}
          {lowStock && (
            <Badge variant="outline" className="border-amber-500/40 bg-background/90 text-amber-600 dark:text-amber-400">
              <Zap className="mr-0.5 h-3 w-3 fill-current" /> Tez sotilmoqda
            </Badge>
          )}
        </div>

        <button
          onClick={handleToggleWishlist}
          aria-label="Sevimlilarga qo'shish"
          className={cn(
            "absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full bg-background/90 text-foreground shadow-sm backdrop-blur transition-colors hover:bg-background",
            isWishlisted && "text-destructive"
          )}
        >
          <Heart className={cn("h-4 w-4", isWishlisted && "fill-current")} />
        </button>

        {outOfStock && (
          <div className="absolute inset-0 flex items-center justify-center bg-background/70 backdrop-blur-sm">
            <Badge variant="secondary">Tugagan</Badge>
          </div>
        )}

        <div className="absolute inset-x-3 bottom-3 flex translate-y-14 gap-1.5 opacity-0 transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100">
          <button
            onClick={handleAddToCart}
            disabled={outOfStock}
            className="flex flex-1 items-center justify-center gap-1.5 rounded-full bg-foreground py-2.5 text-xs font-medium text-background shadow-lg disabled:pointer-events-none sm:text-sm"
          >
            <ShoppingBag className="h-4 w-4" /> Savatga
          </button>
          <button
            onClick={handleQuickBuy}
            disabled={outOfStock}
            aria-label="Tez xarid qilish"
            title="Tez xarid qilish"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-lg disabled:pointer-events-none sm:h-auto sm:w-11"
          >
            <Zap className="h-4 w-4 fill-current" />
          </button>
        </div>
      </div>

      <div className="flex flex-1 flex-col gap-1.5 p-4">
        <span className="text-xs font-medium uppercase tracking-wide text-muted-foreground">{product.brand}</span>
        <h3 className="line-clamp-2 text-sm font-semibold leading-snug">{product.name}</h3>

        <div className="flex items-center gap-1 text-xs text-muted-foreground">
          <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
          <span className="font-medium text-foreground">{product.rating.toFixed(1)}</span>
          <span>({product.reviewsCount})</span>
        </div>

        <div className="mt-auto flex items-baseline gap-2 pt-1">
          <span className="text-base font-bold">{formatCurrency(product.price)}</span>
          {product.oldPrice && product.oldPrice > product.price && (
            <span className="text-xs text-muted-foreground line-through">{formatCurrency(product.oldPrice)}</span>
          )}
        </div>
      </div>
    </Link>
  );
}

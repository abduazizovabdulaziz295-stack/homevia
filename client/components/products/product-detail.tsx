"use client";

import * as React from "react";
import Link from "next/link";
import { Heart, Minus, Plus, ShoppingBag, Star, Truck, ShieldCheck, RotateCcw } from "lucide-react";
import { toast } from "sonner";
import { Product } from "@/types";
import { cn, formatCurrency } from "@/lib/utils";
import { useCartStore } from "@/store/cart-store";
import { useUIStore } from "@/store/ui-store";
import { useIsWishlisted, useToggleWishlist } from "@/hooks/use-wishlist";
import { useRelatedProducts } from "@/hooks/use-products";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ProductGallery } from "@/components/products/product-gallery";
import { ProductCard } from "@/components/products/product-card";
import { BlurFade } from "@/components/magicui/blur-fade";
import { SectionHeading } from "@/components/shared/section-heading";

export function ProductDetail({ product }: { product: Product }) {
  const [quantity, setQuantity] = React.useState(1);
  const [selectedColor, setSelectedColor] = React.useState<string | undefined>(product.colors[0]);
  const router = useRouter();

  const addItem = useCartStore((s) => s.addItem);
  const setCartOpen = useUIStore((s) => s.setCartOpen);
  const isWishlisted = useIsWishlisted(product._id);
  const toggleWishlist = useToggleWishlist();
  const { data: related } = useRelatedProducts(product.slug);

  const category = typeof product.category === "object" ? product.category : null;
  const outOfStock = product.stock <= 0;

  function handleAddToCart() {
    if (outOfStock) return;
    addItem(
      {
        productId: product._id,
        slug: product.slug,
        name: product.name,
        price: product.price,
        oldPrice: product.oldPrice,
        image: product.images[0]?.url ?? "",
        stock: product.stock,
        color: selectedColor,
      },
      quantity
    );
    toast.success("Savatga qo'shildi");
    setCartOpen(true);
  }

  function handleBuyNow() {
    handleAddToCart();
    router.push("/checkout");
  }

  return (
    <div className="container py-8 sm:py-12">
      <nav className="mb-6 flex items-center gap-1.5 text-xs text-muted-foreground">
        <Link href="/" className="hover:text-foreground">Bosh sahifa</Link>
        <span>/</span>
        <Link href="/products" className="hover:text-foreground">Mahsulotlar</Link>
        {category && (
          <>
            <span>/</span>
            <Link href={`/categories/${category.slug}`} className="hover:text-foreground">
              {category.name}
            </Link>
          </>
        )}
        <span>/</span>
        <span className="truncate text-foreground">{product.name}</span>
      </nav>

      <div className="grid gap-10 lg:grid-cols-2">
        <BlurFade>
          <ProductGallery images={product.images} name={product.name} />
        </BlurFade>

        <BlurFade delay={0.1} className="flex flex-col gap-5">
          <div>
            <div className="mb-2 flex items-center gap-2">
              <span className="text-xs font-semibold uppercase tracking-wide text-primary">{product.brand}</span>
              {product.discount > 0 && <Badge variant="destructive">-{product.discount}%</Badge>}
              {product.popular && <Badge variant="accent">Mashhur</Badge>}
            </div>
            <h1 className="text-2xl font-bold leading-tight sm:text-3xl">{product.name}</h1>

            <div className="mt-3 flex items-center gap-4">
              <div className="flex items-center gap-1">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star
                    key={i}
                    className={cn("h-4 w-4", i < Math.round(product.rating) ? "fill-amber-400 text-amber-400" : "text-muted-foreground/30")}
                  />
                ))}
                <span className="ml-1 text-sm font-medium">{product.rating.toFixed(1)}</span>
              </div>
              <span className="text-sm text-muted-foreground">{product.reviewsCount} ta sharh</span>
              <span className={cn("text-sm font-medium", outOfStock ? "text-destructive" : "text-success")}>
                {outOfStock ? "Mavjud emas" : `Omborda: ${product.stock} dona`}
              </span>
            </div>
          </div>

          <div className="flex items-baseline gap-3">
            <span className="text-3xl font-extrabold">{formatCurrency(product.price)}</span>
            {product.oldPrice && product.oldPrice > product.price && (
              <span className="text-lg text-muted-foreground line-through">{formatCurrency(product.oldPrice)}</span>
            )}
          </div>

          {product.colors.length > 0 && (
            <div>
              <p className="mb-2 text-sm font-medium">Rang: <span className="text-muted-foreground">{selectedColor}</span></p>
              <div className="flex flex-wrap gap-2">
                {product.colors.map((color) => (
                  <button
                    key={color}
                    onClick={() => setSelectedColor(color)}
                    className={cn(
                      "rounded-full border px-4 py-1.5 text-sm transition-colors",
                      selectedColor === color ? "border-primary bg-primary/10 text-primary" : "border-border text-muted-foreground hover:border-foreground"
                    )}
                  >
                    {color}
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="flex items-center gap-4">
            <div className="flex items-center rounded-full border border-border">
              <button
                className="flex h-11 w-11 items-center justify-center text-muted-foreground hover:text-foreground disabled:opacity-40"
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                disabled={quantity <= 1}
              >
                <Minus className="h-4 w-4" />
              </button>
              <span className="w-10 text-center font-semibold">{quantity}</span>
              <button
                className="flex h-11 w-11 items-center justify-center text-muted-foreground hover:text-foreground disabled:opacity-40"
                onClick={() => setQuantity((q) => Math.min(product.stock, q + 1))}
                disabled={quantity >= product.stock}
              >
                <Plus className="h-4 w-4" />
              </button>
            </div>

            <Button variant="outline" size="icon" className="h-11 w-11 shrink-0" onClick={() => toggleWishlist.mutate({ productId: product._id, isWishlisted })}>
              <Heart className={cn("h-4 w-4", isWishlisted && "fill-destructive text-destructive")} />
            </Button>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row">
            <Button size="lg" className="flex-1" onClick={handleAddToCart} disabled={outOfStock}>
              <ShoppingBag className="h-4 w-4" /> Savatga qo&apos;shish
            </Button>
            <Button size="lg" variant="dark" className="flex-1" onClick={handleBuyNow} disabled={outOfStock}>
              Hoziroq sotib olish
            </Button>
          </div>

          <Separator />

          <div className="grid grid-cols-3 gap-3 text-center text-xs text-muted-foreground">
            <div className="flex flex-col items-center gap-1.5">
              <Truck className="h-5 w-5 text-primary" />
              Tezkor yetkazib berish
            </div>
            <div className="flex flex-col items-center gap-1.5">
              <ShieldCheck className="h-5 w-5 text-primary" />
              {product.warranty} kafolat
            </div>
            <div className="flex flex-col items-center gap-1.5">
              <RotateCcw className="h-5 w-5 text-primary" />
              14 kun qaytarish
            </div>
          </div>
        </BlurFade>
      </div>

      <div className="mt-14">
        <Tabs defaultValue="description">
          <TabsList>
            <TabsTrigger value="description">Tavsif</TabsTrigger>
            <TabsTrigger value="specs">Xususiyatlar</TabsTrigger>
          </TabsList>
          <TabsContent value="description">
            <p className="max-w-3xl whitespace-pre-line text-sm leading-relaxed text-muted-foreground">
              {product.description}
            </p>
          </TabsContent>
          <TabsContent value="specs">
            <div className="grid max-w-2xl gap-px overflow-hidden rounded-xl border border-border bg-border sm:grid-cols-2">
              {product.specifications.map((spec) => (
                <div key={spec.key} className="flex justify-between gap-4 bg-card px-4 py-3 text-sm">
                  <span className="text-muted-foreground">{spec.key}</span>
                  <span className="font-medium">{spec.value}</span>
                </div>
              ))}
            </div>
          </TabsContent>
        </Tabs>
      </div>

      {!!related?.length && (
        <div className="mt-16">
          <SectionHeading eyebrow="O'xshash mahsulotlar" title="Sizga yoqishi mumkin" />
          <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
            {related.map((p) => (
              <ProductCard key={p._id} product={p} />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

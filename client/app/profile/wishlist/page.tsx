"use client";

import { Heart, Loader2 } from "lucide-react";
import { useWishlist } from "@/hooks/use-wishlist";
import { ProductCard } from "@/components/products/product-card";
import { EmptyState } from "@/components/shared/empty-state";
import { Button } from "@/components/ui/button";
import Link from "next/link";

export default function WishlistPage() {
  const { data: wishlist, isLoading } = useWishlist();

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-24">
        <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (!wishlist?.products.length) {
    return (
      <EmptyState
        icon={Heart}
        title="Sevimlilar ro'yxati bo'sh"
        description="Yoqtirgan mahsulotlaringizni yurak belgisi orqali shu yerga qo'shing"
        action={
          <Button asChild>
            <Link href="/products">Mahsulotlarni ko&apos;rish</Link>
          </Button>
        }
      />
    );
  }

  return (
    <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
      {wishlist.products.map((product) => (
        <ProductCard key={product._id} product={product} />
      ))}
    </div>
  );
}

"use client";

import { use } from "react";
import { Loader2 } from "lucide-react";
import { useAdminProduct } from "@/hooks/use-admin-products";
import { ProductForm } from "@/components/admin/product-form";

export default function EditProductPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const { data: product, isLoading } = useAdminProduct(id);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-24">
        <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (!product) return <p className="text-sm text-muted-foreground">Mahsulot topilmadi</p>;

  return (
    <div className="mx-auto max-w-3xl">
      <ProductForm product={product} />
    </div>
  );
}

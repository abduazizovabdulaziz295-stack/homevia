"use client";

import * as React from "react";
import Link from "next/link";
import Image from "next/image";
import { toast } from "sonner";
import { Plus, Search, Pencil, Trash2, Package } from "lucide-react";
import { useAdminProducts, useDeleteProduct } from "@/hooks/use-admin-products";
import { useDebounce } from "@/hooks/use-debounce";
import { formatCurrency } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { EmptyState } from "@/components/shared/empty-state";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";

export default function AdminProductsPage() {
  const [search, setSearch] = React.useState("");
  const [page, setPage] = React.useState(1);
  const [pendingDelete, setPendingDelete] = React.useState<string | null>(null);
  const debouncedSearch = useDebounce(search, 400);

  const { data, isLoading } = useAdminProducts({ search: debouncedSearch, page, limit: 20 });
  const deleteProduct = useDeleteProduct();

  async function confirmDelete() {
    if (!pendingDelete) return;
    try {
      await deleteProduct.mutateAsync(pendingDelete);
      toast.success("Mahsulot o'chirildi");
    } catch {
      toast.error("O'chirishda xatolik yuz berdi");
    } finally {
      setPendingDelete(null);
    }
  }

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative w-full sm:max-w-xs">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder="Mahsulot qidirish…"
            className="pl-10"
          />
        </div>
        <Button asChild>
          <Link href="/admin/products/new">
            <Plus className="h-4 w-4" /> Yangi mahsulot
          </Link>
        </Button>
      </div>

      <div className="overflow-x-auto rounded-2xl border border-border bg-card">
        <table className="w-full min-w-[720px] text-sm">
          <thead>
            <tr className="border-b border-border text-left text-xs uppercase tracking-wide text-muted-foreground">
              <th className="p-4 font-medium">Mahsulot</th>
              <th className="p-4 font-medium">Kategoriya</th>
              <th className="p-4 font-medium">Narx</th>
              <th className="p-4 font-medium">Ombor</th>
              <th className="p-4 font-medium">Holat</th>
              <th className="p-4 font-medium text-right">Amallar</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {isLoading ? (
              Array.from({ length: 6 }).map((_, i) => (
                <tr key={i}>
                  <td className="p-4" colSpan={6}>
                    <Skeleton className="h-10 w-full" />
                  </td>
                </tr>
              ))
            ) : !data?.items.length ? (
              <tr>
                <td colSpan={6} className="p-10">
                  <EmptyState icon={Package} title="Mahsulot topilmadi" />
                </td>
              </tr>
            ) : (
              data.items.map((product) => (
                <tr key={product._id} className="hover:bg-secondary/50">
                  <td className="p-4">
                    <div className="flex items-center gap-3">
                      <div className="relative h-11 w-11 shrink-0 overflow-hidden rounded-lg bg-secondary">
                        {product.images[0] && (
                          <Image src={product.images[0].url} alt={product.name} fill sizes="44px" className="object-cover" />
                        )}
                      </div>
                      <div className="min-w-0">
                        <p className="max-w-[220px] truncate font-medium">{product.name}</p>
                        <p className="text-xs text-muted-foreground">{product.brand}</p>
                      </div>
                    </div>
                  </td>
                  <td className="p-4 text-muted-foreground">
                    {typeof product.category === "object" ? product.category.name : "—"}
                  </td>
                  <td className="p-4 font-medium">{formatCurrency(product.price)}</td>
                  <td className="p-4">
                    <span className={product.stock <= 5 ? "font-semibold text-destructive" : ""}>{product.stock}</span>
                  </td>
                  <td className="p-4">
                    <Badge variant={product.isActive ? "success" : "secondary"}>{product.isActive ? "Faol" : "Nofaol"}</Badge>
                  </td>
                  <td className="p-4">
                    <div className="flex justify-end gap-1">
                      <Button variant="ghost" size="icon" asChild>
                        <Link href={`/admin/products/${product._id}/edit`}>
                          <Pencil className="h-4 w-4" />
                        </Link>
                      </Button>
                      <Button variant="ghost" size="icon" onClick={() => setPendingDelete(product._id)}>
                        <Trash2 className="h-4 w-4 text-destructive" />
                      </Button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {data?.meta && data.meta.totalPages > 1 && (
        <div className="flex justify-center gap-2">
          {Array.from({ length: data.meta.totalPages }).map((_, i) => (
            <Button key={i} size="icon" variant={page === i + 1 ? "default" : "outline"} onClick={() => setPage(i + 1)}>
              {i + 1}
            </Button>
          ))}
        </div>
      )}

      <Dialog open={!!pendingDelete} onOpenChange={(open) => !open && setPendingDelete(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Mahsulotni o&apos;chirish</DialogTitle>
          </DialogHeader>
          <p className="text-sm text-muted-foreground">
            Ushbu mahsulotni o&apos;chirishni tasdiqlaysizmi? Bu amalni ortga qaytarib bo&apos;lmaydi.
          </p>
          <DialogFooter>
            <Button variant="outline" onClick={() => setPendingDelete(null)}>
              Bekor qilish
            </Button>
            <Button variant="destructive" onClick={confirmDelete} disabled={deleteProduct.isPending}>
              O&apos;chirish
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

"use client";

import * as React from "react";
import Image from "next/image";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { Plus, Pencil, Trash2, FolderTree, Loader2 } from "lucide-react";
import {
  useAdminCategories,
  useCreateCategory,
  useUpdateCategory,
  useDeleteCategory,
} from "@/hooks/use-admin-categories";
import { Category } from "@/types";
import { ApiClientError } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { EmptyState } from "@/components/shared/empty-state";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";

interface CategoryFormValues {
  name: string;
  description: string;
  order: number;
}

export default function AdminCategoriesPage() {
  const { data: categories, isLoading } = useAdminCategories();
  const createCategory = useCreateCategory();
  const updateCategory = useUpdateCategory();
  const deleteCategory = useDeleteCategory();

  const [editing, setEditing] = React.useState<Category | null>(null);
  const [formOpen, setFormOpen] = React.useState(false);
  const [pendingDelete, setPendingDelete] = React.useState<Category | null>(null);
  const [imageFile, setImageFile] = React.useState<File | null>(null);

  const form = useForm<CategoryFormValues>({ defaultValues: { name: "", description: "", order: 0 } });

  function openCreate() {
    setEditing(null);
    setImageFile(null);
    form.reset({ name: "", description: "", order: 0 });
    setFormOpen(true);
  }

  function openEdit(category: Category) {
    setEditing(category);
    setImageFile(null);
    form.reset({ name: category.name, description: category.description ?? "", order: category.order });
    setFormOpen(true);
  }

  async function onSubmit(values: CategoryFormValues) {
    const formData = new FormData();
    formData.append("name", values.name);
    formData.append("description", values.description);
    formData.append("order", String(values.order));
    if (imageFile) formData.append("image", imageFile);

    try {
      if (editing) {
        await updateCategory.mutateAsync({ id: editing._id, formData });
        toast.success("Kategoriya yangilandi");
      } else {
        await createCategory.mutateAsync(formData);
        toast.success("Kategoriya yaratildi");
      }
      setFormOpen(false);
    } catch (err) {
      toast.error(err instanceof ApiClientError ? err.message : "Xatolik yuz berdi");
    }
  }

  async function confirmDelete() {
    if (!pendingDelete) return;
    try {
      await deleteCategory.mutateAsync(pendingDelete._id);
      toast.success("Kategoriya o'chirildi");
    } catch (err) {
      toast.error(err instanceof ApiClientError ? err.message : "O'chirishda xatolik");
    } finally {
      setPendingDelete(null);
    }
  }

  const isPending = createCategory.isPending || updateCategory.isPending;

  return (
    <div className="flex flex-col gap-5">
      <div className="flex justify-end">
        <Button onClick={openCreate}>
          <Plus className="h-4 w-4" /> Yangi kategoriya
        </Button>
      </div>

      {isLoading ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <Skeleton key={i} className="h-32 rounded-2xl" />
          ))}
        </div>
      ) : !categories?.length ? (
        <EmptyState icon={FolderTree} title="Kategoriyalar yo'q" />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {categories.map((category) => (
            <div key={category._id} className="flex items-center gap-4 rounded-2xl border border-border bg-card p-4">
              <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-xl bg-secondary">
                {category.image?.url && <Image src={category.image.url} alt={category.name} fill sizes="56px" className="object-cover" />}
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate font-medium">{category.name}</p>
                <p className="text-xs text-muted-foreground">{category.productCount ?? 0} ta mahsulot</p>
              </div>
              <div className="flex gap-1">
                <Button variant="ghost" size="icon" onClick={() => openEdit(category)}>
                  <Pencil className="h-4 w-4" />
                </Button>
                <Button variant="ghost" size="icon" onClick={() => setPendingDelete(category)}>
                  <Trash2 className="h-4 w-4 text-destructive" />
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}

      <Dialog open={formOpen} onOpenChange={setFormOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editing ? "Kategoriyani tahrirlash" : "Yangi kategoriya"}</DialogTitle>
          </DialogHeader>
          <form onSubmit={form.handleSubmit(onSubmit)} className="flex flex-col gap-4">
            <div className="space-y-1.5">
              <Label>Nomi</Label>
              <Input {...form.register("name", { required: true })} />
            </div>
            <div className="space-y-1.5">
              <Label>Tavsif</Label>
              <Textarea rows={3} {...form.register("description")} />
            </div>
            <div className="space-y-1.5">
              <Label>Tartib raqami</Label>
              <Input type="number" {...form.register("order", { valueAsNumber: true })} />
            </div>
            <div className="space-y-1.5">
              <Label>Rasm</Label>
              <Input type="file" accept="image/*" onChange={(e) => setImageFile(e.target.files?.[0] ?? null)} />
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setFormOpen(false)}>
                Bekor qilish
              </Button>
              <Button type="submit" disabled={isPending}>
                {isPending && <Loader2 className="h-4 w-4 animate-spin" />}
                Saqlash
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <Dialog open={!!pendingDelete} onOpenChange={(open) => !open && setPendingDelete(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Kategoriyani o&apos;chirish</DialogTitle>
          </DialogHeader>
          <p className="text-sm text-muted-foreground">
            &ldquo;{pendingDelete?.name}&rdquo; kategoriyasini o&apos;chirishni tasdiqlaysizmi?
          </p>
          <DialogFooter>
            <Button variant="outline" onClick={() => setPendingDelete(null)}>
              Bekor qilish
            </Button>
            <Button variant="destructive" onClick={confirmDelete}>
              O&apos;chirish
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

"use client";

import * as React from "react";
import { useForm, useFieldArray } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Loader2, Plus, Trash2, X } from "lucide-react";
import { Product } from "@/types";
import { useAdminCategories } from "@/hooks/use-admin-categories";
import { useCreateProduct, useUpdateProduct, useRemoveProductImage } from "@/hooks/use-admin-products";
import { ApiClientError } from "@/lib/api";
import { ImageUploader, PendingImage } from "@/components/admin/image-uploader";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

const schema = z.object({
  name: z.string().trim().min(2, "Nomini kiriting"),
  category: z.string().min(1, "Kategoriyani tanlang"),
  brand: z.string().trim().min(1, "Brendni kiriting"),
  price: z.coerce.number().min(0, "Narxni kiriting"),
  oldPrice: z.coerce.number().min(0).optional().or(z.literal("")),
  stock: z.coerce.number().int().min(0),
  warranty: z.string().trim().min(1),
  description: z.string().trim().min(1, "Tavsifni kiriting"),
  featured: z.boolean(),
  popular: z.boolean(),
  colors: z.array(z.object({ value: z.string().min(1) })),
  specifications: z.array(z.object({ key: z.string().min(1), value: z.string().min(1) })),
});
type FormValues = z.infer<typeof schema>;

export function ProductForm({ product }: { product?: Product }) {
  const router = useRouter();
  const isEdit = !!product;
  const { data: categories } = useAdminCategories();
  const createProduct = useCreateProduct();
  const updateProduct = useUpdateProduct();
  const removeImage = useRemoveProductImage();

  const [pendingImages, setPendingImages] = React.useState<PendingImage[]>([]);
  const [existingImages, setExistingImages] = React.useState(product?.images ?? []);

  const form = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      name: product?.name ?? "",
      category: typeof product?.category === "object" ? product.category._id : (product?.category as string) ?? "",
      brand: product?.brand ?? "",
      price: product?.price ?? 0,
      oldPrice: product?.oldPrice ?? undefined,
      stock: product?.stock ?? 0,
      warranty: product?.warranty ?? "12 oy",
      description: product?.description ?? "",
      featured: product?.featured ?? false,
      popular: product?.popular ?? false,
      colors: product?.colors.map((c) => ({ value: c })) ?? [],
      specifications: product?.specifications ?? [],
    },
  });

  const colorsArray = useFieldArray({ control: form.control, name: "colors" as never });
  const specsArray = useFieldArray({ control: form.control, name: "specifications" });

  const isPending = createProduct.isPending || updateProduct.isPending;

  async function onSubmit(values: FormValues) {
    const formData = new FormData();
    formData.append("name", values.name);
    formData.append("category", values.category);
    formData.append("brand", values.brand);
    formData.append("price", String(values.price));
    if (values.oldPrice) formData.append("oldPrice", String(values.oldPrice));
    formData.append("stock", String(values.stock));
    formData.append("warranty", values.warranty);
    formData.append("description", values.description);
    formData.append("featured", String(values.featured));
    formData.append("popular", String(values.popular));
    formData.append("colors", JSON.stringify(values.colors.map((c) => c.value)));
    formData.append("specifications", JSON.stringify(values.specifications));
    pendingImages.forEach((img) => formData.append("images", img.file));

    try {
      if (isEdit && product) {
        await updateProduct.mutateAsync({ id: product._id, formData });
        toast.success("Mahsulot yangilandi");
      } else {
        await createProduct.mutateAsync(formData);
        toast.success("Mahsulot yaratildi");
      }
      router.push("/admin/products");
    } catch (err) {
      toast.error(err instanceof ApiClientError ? err.message : "Xatolik yuz berdi");
    }
  }

  async function handleRemoveExisting(key: string) {
    if (!product) {
      setExistingImages((prev) => prev.filter((i) => i.key !== key));
      return;
    }
    await removeImage.mutateAsync({ id: product._id, key });
    setExistingImages((prev) => prev.filter((i) => i.key !== key));
  }

  return (
    <form onSubmit={form.handleSubmit(onSubmit)} className="flex flex-col gap-6">
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Asosiy ma&apos;lumotlar</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-1.5 sm:col-span-2">
            <Label>Mahsulot nomi</Label>
            <Input {...form.register("name")} placeholder="Samsung RB37 No Frost Muzlatgich" />
            {form.formState.errors.name && <p className="text-xs text-destructive">{form.formState.errors.name.message}</p>}
          </div>
          <div className="space-y-1.5">
            <Label>Kategoriya</Label>
            <Select value={form.watch("category")} onValueChange={(v) => form.setValue("category", v)}>
              <SelectTrigger>
                <SelectValue placeholder="Tanlang" />
              </SelectTrigger>
              <SelectContent>
                {categories?.map((c) => (
                  <SelectItem key={c._id} value={c._id}>
                    {c.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {form.formState.errors.category && <p className="text-xs text-destructive">{form.formState.errors.category.message}</p>}
          </div>
          <div className="space-y-1.5">
            <Label>Brend</Label>
            <Input {...form.register("brand")} placeholder="Samsung" />
            {form.formState.errors.brand && <p className="text-xs text-destructive">{form.formState.errors.brand.message}</p>}
          </div>
          <div className="space-y-1.5">
            <Label>Narxi (UZS)</Label>
            <Input type="number" {...form.register("price")} />
            {form.formState.errors.price && <p className="text-xs text-destructive">{form.formState.errors.price.message}</p>}
          </div>
          <div className="space-y-1.5">
            <Label>Eski narx (ixtiyoriy)</Label>
            <Input type="number" {...form.register("oldPrice")} />
          </div>
          <div className="space-y-1.5">
            <Label>Ombordagi soni</Label>
            <Input type="number" {...form.register("stock")} />
          </div>
          <div className="space-y-1.5">
            <Label>Kafolat</Label>
            <Input {...form.register("warranty")} placeholder="12 oy" />
          </div>
          <div className="space-y-1.5 sm:col-span-2">
            <Label>Tavsif</Label>
            <Textarea rows={4} {...form.register("description")} />
            {form.formState.errors.description && <p className="text-xs text-destructive">{form.formState.errors.description.message}</p>}
          </div>
          <div className="flex items-center justify-between rounded-xl border border-border p-4">
            <div>
              <p className="text-sm font-medium">Tanlangan mahsulot</p>
              <p className="text-xs text-muted-foreground">Bosh sahifada ko&apos;rsatiladi</p>
            </div>
            <Switch checked={form.watch("featured")} onCheckedChange={(v) => form.setValue("featured", v)} />
          </div>
          <div className="flex items-center justify-between rounded-xl border border-border p-4">
            <div>
              <p className="text-sm font-medium">Mashhur mahsulot</p>
              <p className="text-xs text-muted-foreground">Trend bo&apos;limida ko&apos;rsatiladi</p>
            </div>
            <Switch checked={form.watch("popular")} onCheckedChange={(v) => form.setValue("popular", v)} />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Rasmlar</CardTitle>
        </CardHeader>
        <CardContent>
          <ImageUploader
            existingImages={existingImages}
            onRemoveExisting={handleRemoveExisting}
            pendingImages={pendingImages}
            onPendingChange={setPendingImages}
          />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Ranglar</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col gap-2">
          {colorsArray.fields.map((field, i) => (
            <div key={field.id} className="flex gap-2">
              <Input {...form.register(`colors.${i}.value` as const)} placeholder="Masalan: Kumush" />
              <Button type="button" variant="ghost" size="icon" onClick={() => colorsArray.remove(i)}>
                <X className="h-4 w-4" />
              </Button>
            </div>
          ))}
          <Button type="button" variant="outline" size="sm" className="w-fit" onClick={() => colorsArray.append({ value: "" })}>
            <Plus className="h-4 w-4" /> Rang qo&apos;shish
          </Button>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Texnik xususiyatlar</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col gap-2">
          {specsArray.fields.map((field, i) => (
            <div key={field.id} className="flex gap-2">
              <Input {...form.register(`specifications.${i}.key` as const)} placeholder="Xususiyat (masalan: Sig'imi)" />
              <Input {...form.register(`specifications.${i}.value` as const)} placeholder="Qiymat (masalan: 367 L)" />
              <Button type="button" variant="ghost" size="icon" onClick={() => specsArray.remove(i)}>
                <Trash2 className="h-4 w-4" />
              </Button>
            </div>
          ))}
          <Button type="button" variant="outline" size="sm" className="w-fit" onClick={() => specsArray.append({ key: "", value: "" })}>
            <Plus className="h-4 w-4" /> Xususiyat qo&apos;shish
          </Button>
        </CardContent>
      </Card>

      <div className="flex justify-end gap-3">
        <Button type="button" variant="outline" onClick={() => router.push("/admin/products")}>
          Bekor qilish
        </Button>
        <Button type="submit" disabled={isPending}>
          {isPending && <Loader2 className="h-4 w-4 animate-spin" />}
          {isEdit ? "Saqlash" : "Mahsulot yaratish"}
        </Button>
      </div>
    </form>
  );
}

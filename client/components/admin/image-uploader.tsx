"use client";

import * as React from "react";
import Image from "next/image";
import { ImagePlus, Star, Trash2, Upload } from "lucide-react";
import { cn } from "@/lib/utils";
import { ProductImage } from "@/types";

const ALLOWED_TYPES = ["image/jpeg", "image/jpg", "image/png", "image/webp"];
const MAX_SIZE = 8 * 1024 * 1024;

export interface PendingImage {
  file: File;
  previewUrl: string;
}

interface ImageUploaderProps {
  existingImages: ProductImage[];
  onRemoveExisting: (key: string) => void;
  pendingImages: PendingImage[];
  onPendingChange: (images: PendingImage[]) => void;
}

export function ImageUploader({ existingImages, onRemoveExisting, pendingImages, onPendingChange }: ImageUploaderProps) {
  const [dragActive, setDragActive] = React.useState(false);
  const inputRef = React.useRef<HTMLInputElement>(null);

  function addFiles(files: FileList | null) {
    if (!files) return;
    const next: PendingImage[] = [...pendingImages];
    for (const file of Array.from(files)) {
      if (!ALLOWED_TYPES.includes(file.type)) continue;
      if (file.size > MAX_SIZE) continue;
      next.push({ file, previewUrl: URL.createObjectURL(file) });
    }
    onPendingChange(next);
  }

  function removePending(index: number) {
    const next = [...pendingImages];
    URL.revokeObjectURL(next[index].previewUrl);
    next.splice(index, 1);
    onPendingChange(next);
  }

  const totalCount = existingImages.length + pendingImages.length;

  return (
    <div className="flex flex-col gap-4">
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDragActive(true);
        }}
        onDragLeave={() => setDragActive(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragActive(false);
          addFiles(e.dataTransfer.files);
        }}
        onClick={() => inputRef.current?.click()}
        className={cn(
          "flex cursor-pointer flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed p-8 text-center transition-colors",
          dragActive ? "border-primary bg-primary/5" : "border-border hover:border-foreground/30"
        )}
      >
        <input
          ref={inputRef}
          type="file"
          accept="image/jpeg,image/jpg,image/png,image/webp"
          multiple
          className="hidden"
          onChange={(e) => addFiles(e.target.files)}
        />
        <Upload className="h-8 w-8 text-muted-foreground" />
        <p className="text-sm font-medium">Rasmlarni shu yerga tashlang yoki bosing</p>
        <p className="text-xs text-muted-foreground">JPG, PNG, WEBP — har biri 8MB gacha</p>
      </div>

      {totalCount > 0 && (
        <div className="grid grid-cols-3 gap-3 sm:grid-cols-4 lg:grid-cols-5">
          {existingImages.map((img, i) => (
            <div key={img.key} className="group relative aspect-square overflow-hidden rounded-xl border border-border bg-secondary">
              <Image src={img.url} alt={img.alt || "product"} fill sizes="120px" className="object-cover" />
              {i === 0 && (
                <span className="absolute left-1.5 top-1.5 flex items-center gap-1 rounded-full bg-primary px-2 py-0.5 text-[10px] font-semibold text-primary-foreground">
                  <Star className="h-2.5 w-2.5 fill-current" /> Asosiy
                </span>
              )}
              <button
                type="button"
                onClick={() => onRemoveExisting(img.key)}
                className="absolute right-1.5 top-1.5 flex h-6 w-6 items-center justify-center rounded-full bg-background/90 text-destructive opacity-0 transition-opacity group-hover:opacity-100"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          ))}
          {pendingImages.map((img, i) => (
            <div key={img.previewUrl} className="group relative aspect-square overflow-hidden rounded-xl border border-dashed border-primary/50 bg-secondary">
              <Image src={img.previewUrl} alt="new upload" fill sizes="120px" className="object-cover" />
              <span className="absolute left-1.5 top-1.5 rounded-full bg-amber-500 px-2 py-0.5 text-[10px] font-semibold text-white">Yangi</span>
              <button
                type="button"
                onClick={() => removePending(i)}
                className="absolute right-1.5 top-1.5 flex h-6 w-6 items-center justify-center rounded-full bg-background/90 text-destructive opacity-0 transition-opacity group-hover:opacity-100"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          ))}
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            className="flex aspect-square items-center justify-center rounded-xl border border-dashed border-border text-muted-foreground hover:border-foreground/40 hover:text-foreground"
          >
            <ImagePlus className="h-5 w-5" />
          </button>
        </div>
      )}
    </div>
  );
}

"use client";

import * as React from "react";
import Image from "next/image";
import { cn } from "@/lib/utils";
import { ProductImage } from "@/types";

export function ProductGallery({ images, name }: { images: ProductImage[]; name: string }) {
  const [active, setActive] = React.useState(0);
  const [zoomPos, setZoomPos] = React.useState({ x: 50, y: 50 });
  const [zooming, setZooming] = React.useState(false);

  const current = images[active];

  return (
    <div className="flex flex-col gap-4 sm:flex-row-reverse sm:gap-3">
      <div
        className="relative aspect-square w-full flex-1 overflow-hidden rounded-2xl border border-border bg-secondary"
        onMouseMove={(e) => {
          const rect = e.currentTarget.getBoundingClientRect();
          setZoomPos({
            x: ((e.clientX - rect.left) / rect.width) * 100,
            y: ((e.clientY - rect.top) / rect.height) * 100,
          });
        }}
        onMouseEnter={() => setZooming(true)}
        onMouseLeave={() => setZooming(false)}
      >
        {current ? (
          <Image
            src={current.url}
            alt={current.alt || name}
            fill
            priority
            sizes="(min-width: 1024px) 560px, 90vw"
            className="object-cover transition-transform duration-300 ease-out"
            style={
              zooming
                ? { transform: "scale(1.7)", transformOrigin: `${zoomPos.x}% ${zoomPos.y}%` }
                : undefined
            }
          />
        ) : (
          <div className="flex h-full items-center justify-center text-muted-foreground">Rasm yo&apos;q</div>
        )}
      </div>

      {images.length > 1 && (
        <div className="flex gap-3 overflow-x-auto sm:w-20 sm:flex-col sm:overflow-visible">
          {images.map((img, i) => (
            <button
              key={img.key}
              onClick={() => setActive(i)}
              className={cn(
                "relative aspect-square w-16 shrink-0 overflow-hidden rounded-xl border-2 transition-colors sm:w-full",
                active === i ? "border-primary" : "border-transparent hover:border-border"
              )}
            >
              <Image src={img.url} alt={img.alt || name} fill sizes="80px" className="object-cover" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

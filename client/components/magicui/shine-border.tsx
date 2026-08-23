"use client";

import { cn } from "@/lib/utils";

interface ShineBorderProps {
  borderWidth?: number;
  duration?: number;
  shineColor?: string | string[];
  className?: string;
}

export function ShineBorder({
  borderWidth = 1,
  duration = 10,
  shineColor = ["hsl(var(--primary))", "#a78bfa", "hsl(var(--primary))"],
  className,
}: ShineBorderProps) {
  const colors = Array.isArray(shineColor) ? shineColor.join(",") : shineColor;
  return (
    <div
      style={
        {
          "--border-width": `${borderWidth}px`,
          "--duration": `${duration}s`,
          backgroundImage: `radial-gradient(transparent, transparent, ${colors}, transparent, transparent)`,
          backgroundSize: "300% 300%",
          mask: `linear-gradient(#000, #000) padding-box, linear-gradient(#000, #000)`,
          WebkitMask: `linear-gradient(#000, #000) padding-box, linear-gradient(#000, #000)`,
          WebkitMaskComposite: "xor",
          maskComposite: "exclude",
          padding: "var(--border-width)",
        } as React.CSSProperties
      }
      className={cn(
        "pointer-events-none absolute inset-0 size-full rounded-[inherit] animate-aurora bg-[length:300%_300%]",
        className
      )}
    />
  );
}

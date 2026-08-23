"use client";

import { useId } from "react";
import { cn } from "@/lib/utils";

interface GridPatternProps {
  width?: number;
  height?: number;
  className?: string;
  strokeDasharray?: string;
}

export function GridPattern({ width = 40, height = 40, className, strokeDasharray = "0" }: GridPatternProps) {
  const id = useId();

  return (
    <svg aria-hidden className={cn("pointer-events-none absolute inset-0 h-full w-full fill-foreground/[0.02] stroke-foreground/[0.08]", className)}>
      <defs>
        <pattern id={id} width={width} height={height} patternUnits="userSpaceOnUse" x="-1" y="-1">
          <path d={`M.5 ${height}V.5H${width}`} fill="none" strokeDasharray={strokeDasharray} />
        </pattern>
      </defs>
      <rect width="100%" height="100%" strokeWidth={0} fill={`url(#${id})`} />
    </svg>
  );
}

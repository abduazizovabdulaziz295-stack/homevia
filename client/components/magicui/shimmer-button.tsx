import React from "react";
import Link from "next/link";
import { cn } from "@/lib/utils";

const shimmerClass =
  "group relative isolate flex items-center justify-center gap-2 overflow-hidden rounded-full bg-primary px-7 py-3.5 text-sm font-semibold text-primary-foreground shadow-[0_1px_0_0_rgba(255,255,255,0.2)_inset] transition-transform duration-300 active:scale-[0.97]";

function ShimmerOverlay() {
  return (
    <>
      <span
        className="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/40 to-transparent transition-transform duration-1000 ease-out group-hover:translate-x-full"
        aria-hidden
      />
    </>
  );
}

export interface ShimmerButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  href?: string;
}

export const ShimmerButton = React.forwardRef<HTMLButtonElement, ShimmerButtonProps>(
  ({ className, children, href, style, ...props }, ref) => {
    if (href) {
      return (
        <Link href={href} className={cn(shimmerClass, className)} style={style}>
          <ShimmerOverlay />
          <span className="relative z-10 flex items-center gap-2">{children}</span>
        </Link>
      );
    }

    return (
      <button ref={ref} style={style} className={cn(shimmerClass, className)} {...props}>
        <ShimmerOverlay />
        <span className="relative z-10 flex items-center gap-2">{children}</span>
      </button>
    );
  }
);

ShimmerButton.displayName = "ShimmerButton";

import { cn } from "@/lib/utils";

interface RippleProps {
  className?: string;
  rippleCount?: number;
}

export function Ripple({ className, rippleCount = 6 }: RippleProps) {
  return (
    <div className={cn("pointer-events-none absolute inset-0 select-none [mask-image:linear-gradient(to_bottom,white,transparent)]", className)}>
      {Array.from({ length: rippleCount }).map((_, i) => {
        const size = 80 + i * 90;
        return (
          <div
            key={i}
            style={
              {
                width: `${size}px`,
                height: `${size}px`,
                "--i": i,
              } as React.CSSProperties
            }
            className="absolute left-1/2 top-1/2 animate-ripple rounded-full border border-primary/20 bg-primary/[0.02]"
          />
        );
      })}
    </div>
  );
}

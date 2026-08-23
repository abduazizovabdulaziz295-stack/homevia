import { cn } from "@/lib/utils";

export function AnimatedGradientText({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <span
      className={cn(
        "inline-block bg-[linear-gradient(90deg,hsl(var(--primary)),#a78bfa,hsl(var(--primary)))] bg-[length:200%_auto] bg-clip-text text-transparent animate-aurora",
        className
      )}
    >
      {children}
    </span>
  );
}

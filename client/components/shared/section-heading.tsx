import { cn } from "@/lib/utils";
import { BlurFade } from "@/components/magicui/blur-fade";

export function SectionHeading({
  eyebrow,
  title,
  description,
  className,
  align = "left",
}: {
  eyebrow?: string;
  title: string;
  description?: string;
  className?: string;
  align?: "left" | "center";
}) {
  return (
    <BlurFade className={cn("flex flex-col gap-2", align === "center" && "items-center text-center", className)}>
      {eyebrow && (
        <span className="text-xs font-semibold uppercase tracking-widest text-primary">{eyebrow}</span>
      )}
      <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">{title}</h2>
      {description && <p className="max-w-2xl text-sm text-muted-foreground sm:text-base">{description}</p>}
    </BlurFade>
  );
}

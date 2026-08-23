import { ReactNode } from "react";
import { ArrowRight } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";

const BentoGrid = ({ children, className }: { children: ReactNode; className?: string }) => (
  <div className={cn("grid w-full auto-rows-[18rem] grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3", className)}>
    {children}
  </div>
);

interface BentoCardProps {
  name: string;
  className?: string;
  background?: ReactNode;
  Icon?: React.ElementType;
  description: string;
  href?: string;
  cta?: string;
}

const BentoCard = ({ name, className, background, Icon, description, href, cta }: BentoCardProps) => (
  <div
    className={cn(
      "group relative flex flex-col justify-end overflow-hidden rounded-2xl border border-border bg-card",
      "transform-gpu transition-all duration-300 hover:-translate-y-0.5 hover:shadow-xl",
      className
    )}
  >
    <div className="absolute inset-0">{background}</div>
    <div className="pointer-events-none z-10 flex flex-col gap-1 p-6 transition-transform duration-300 group-hover:-translate-y-2">
      {Icon && <Icon className="mb-2 h-8 w-8 text-primary transition-transform duration-300 group-hover:scale-110" />}
      <h3 className="text-lg font-semibold text-foreground">{name}</h3>
      <p className="max-w-md text-sm text-muted-foreground">{description}</p>
    </div>

    {href && cta && (
      <div className="pointer-events-none absolute bottom-0 z-10 flex w-full translate-y-8 flex-row items-center p-6 pt-0 opacity-0 transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100">
        <Button asChild size="sm" variant="ghost" className="pointer-events-auto px-0 text-primary hover:bg-transparent hover:text-primary/80">
          <a href={href}>
            {cta}
            <ArrowRight className="ml-1 h-3.5 w-3.5" />
          </a>
        </Button>
      </div>
    )}
    <div className="pointer-events-none absolute inset-0 transform-gpu bg-gradient-to-t from-background/10 via-transparent group-hover:from-background/0" />
  </div>
);

export { BentoGrid, BentoCard };

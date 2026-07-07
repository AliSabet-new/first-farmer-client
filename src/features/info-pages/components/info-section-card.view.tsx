import type { LucideIcon } from "lucide-react";

import { cn } from "@/lib/utils";

type InfoSectionCardProps = {
  title: string;
  description: string;
  icon?: LucideIcon;
  tone?: "default" | "primary" | "secondary" | "warning" | "info";
  className?: string;
};

const toneStyles = {
  default: "border-border bg-card",
  primary: "border-primary/20 bg-primary/5",
  secondary: "border-secondary/25 bg-secondary/5",
  warning: "border-amber-200 bg-amber-50",
  info: "border-sky-200 bg-sky-50",
} as const;

const iconToneStyles = {
  default: "bg-muted text-muted-foreground",
  primary: "bg-primary/10 text-primary",
  secondary: "bg-secondary/10 text-secondary",
  warning: "bg-amber-100 text-amber-700",
  info: "bg-sky-100 text-sky-700",
} as const;

export const InfoSectionCard = ({
  title,
  description,
  icon: Icon,
  tone = "default",
  className,
}: InfoSectionCardProps) => {
  return (
    <div className={cn("rounded-2xl border p-4 shadow-sm", toneStyles[tone], className)}>
      <div className="flex items-start gap-3">
        {Icon ? (
          <span
            className={cn(
              "flex size-9 shrink-0 items-center justify-center rounded-xl",
              iconToneStyles[tone],
            )}
          >
            <Icon className="size-4" />
          </span>
        ) : null}
        <div className="min-w-0">
          <h3 className="text-sm font-bold text-foreground">{title}</h3>
          <p className="mt-1.5 text-sm leading-7 text-muted-foreground">{description}</p>
        </div>
      </div>
    </div>
  );
};

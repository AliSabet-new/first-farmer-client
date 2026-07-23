import { ChevronLeft } from "lucide-react";

import { Link } from "@/components/link";
import { cn } from "@/lib/utils";

type InfoLinkRowProps = {
  href: string;
  order: number;
  title: string;
  className?: string;
  variant?: "card" | "flat";
};

export const InfoLinkRow = ({
  href,
  order,
  title,
  className,
  variant = "card",
}: InfoLinkRowProps) => {
  return (
    <Link
      href={href}
      className={cn(
        "flex items-center justify-between gap-3 rounded-lg border px-3 py-2.5 transition",
        variant === "flat"
          ? "border-border/80 bg-muted/35 hover:bg-muted/55"
          : "rounded-2xl border-border bg-card px-4 py-3.5 shadow-sm hover:border-primary/25 hover:bg-primary/5",
        className,
      )}
    >
      <span className="flex min-w-0 flex-1 items-center gap-2">
        <span
          className={cn(
            "shrink-0 text-sm font-bold",
            variant === "flat" ? "text-muted-foreground" : "flex size-8 items-center justify-center rounded-full bg-muted text-xs",
          )}
        >
          {variant === "flat" ? `${order}.` : order}
        </span>
        <span className="min-w-0 text-sm font-semibold leading-6 text-foreground">{title}</span>
      </span>
      <ChevronLeft className="size-4 shrink-0 text-muted-foreground/70" />
    </Link>
  );
};

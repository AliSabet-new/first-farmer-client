"use client";

import { ChevronLeft } from "lucide-react";

import { cn } from "@/lib/utils";

type BlogSectionHeadingProps = {
  title: string;
  accent?: "primary" | "secondary";
  actionLabel?: string;
  onAction?: () => void;
  meta?: string;
  className?: string;
};

export const BlogSectionHeading = ({
  title,
  accent = "primary",
  actionLabel,
  onAction,
  meta,
  className,
}: BlogSectionHeadingProps) => {
  return (
    <div className={cn("flex items-center justify-between gap-2", className)}>
      <div className="flex min-w-0 items-center gap-2">
        <span
          aria-hidden
          className={cn(
            "h-5 w-1.5 shrink-0 rounded-full",
            accent === "secondary" ? "bg-secondary" : "bg-primary",
          )}
        />
        <h2 className="truncate text-[17px] font-bold leading-[25px] text-foreground">
          {title}
        </h2>
      </div>

      {onAction && actionLabel ? (
        <button
          type="button"
          onClick={onAction}
          className="inline-flex shrink-0 items-center gap-0.5 text-[13px] font-semibold text-primary"
        >
          {actionLabel}
          <ChevronLeft className="size-4" />
        </button>
      ) : meta ? (
        <span className="shrink-0 text-[12px] font-medium tabular-nums text-muted-foreground">
          {meta}
        </span>
      ) : null}
    </div>
  );
};

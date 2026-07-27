"use client";

import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

export type BusinessStatusValue = "ACTIVE" | "INACTIVE" | "SUSPENDED" | string;

const STATUS_META: Record<
  string,
  { label: string; className: string }
> = {
  ACTIVE: {
    label: "فعال",
    className: "border-emerald-200/80 bg-emerald-50 text-emerald-800 ring-1 ring-emerald-500/15",
  },
  INACTIVE: {
    label: "غیرفعال",
    className: "border-slate-200/80 bg-slate-50 text-slate-700 ring-1 ring-slate-500/10",
  },
  SUSPENDED: {
    label: "معلق",
    className: "border-amber-200/80 bg-amber-50 text-amber-900 ring-1 ring-amber-500/15",
  },
};

type BusinessStatusBadgeProps = {
  status?: BusinessStatusValue | null;
  size?: "sm" | "md";
  className?: string;
};

export const BusinessStatusBadge = ({
  status,
  size = "sm",
  className,
}: BusinessStatusBadgeProps) => {
  if (!status) return null;
  const meta = STATUS_META[status] ?? {
    label: status,
    className: "border-border bg-muted/50 text-muted-foreground",
  };

  return (
    <Badge
      variant="outline"
      className={cn(
        "rounded-full font-semibold",
        size === "sm" ? "px-2 py-0 text-[10px]" : "px-2.5 py-0.5 text-[11px]",
        meta.className,
        className,
      )}
    >
      <span
        className={cn(
          "ml-1 inline-block size-1.5 rounded-full",
          status === "ACTIVE" && "bg-emerald-500",
          status === "INACTIVE" && "bg-slate-400",
          status === "SUSPENDED" && "bg-amber-500",
          !STATUS_META[status] && "bg-muted-foreground",
        )}
        aria-hidden
      />
      {meta.label}
    </Badge>
  );
};

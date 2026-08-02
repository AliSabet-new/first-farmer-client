"use client";

import { cn } from "@/lib/utils";
import type { SellerBadge } from "@/features/listing-detail/seller-badge.types";

type SellerBadgeChipsProps = {
  badges?: SellerBadge[] | null;
  className?: string;
  size?: "sm" | "md";
  max?: number;
};

export const SellerBadgeChips = ({
  badges,
  className,
  size = "sm",
  max,
}: SellerBadgeChipsProps) => {
  if (!badges?.length) return null;
  const visible = max != null ? badges.slice(0, max) : badges;

  return (
    <div className={cn("flex flex-wrap items-center gap-1", className)}>
      {visible.map((badge) => (
        <span
          key={badge.slug}
          className={cn(
            "inline-flex items-center rounded-md bg-emerald-50 font-bold text-emerald-800 ring-1 ring-emerald-200/80",
            size === "sm" && "px-1.5 py-0.5 text-[9px]",
            size === "md" && "px-2 py-0.5 text-[11px]",
          )}
        >
          {badge.label}
        </span>
      ))}
    </div>
  );
};

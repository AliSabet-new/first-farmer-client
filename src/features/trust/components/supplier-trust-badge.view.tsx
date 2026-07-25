import { Award, BadgeCheck, ShieldCheck } from "lucide-react";

import { cn } from "@/lib/utils";
import { TRUST_LEVEL_SHORT } from "@/features/trust/trust.types";

type SupplierTrustBadgeProps = {
  trustLevel?: number | null;
  className?: string;
  size?: "sm" | "md";
  showLabel?: boolean;
};

export const SupplierTrustBadge = ({
  trustLevel,
  className,
  size = "sm",
  showLabel = false,
}: SupplierTrustBadgeProps) => {
  const level = trustLevel ?? 0;
  // Level 1 = base supplier, no public trust badge
  if (level < 2) return null;

  const iconClass = size === "md" ? "size-5" : "size-4";
  const label = TRUST_LEVEL_SHORT[level] ?? `سطح ${level}`;

  if (level >= 4) {
    if (showLabel) {
      return (
        <span
          className={cn(
            "inline-flex items-center gap-1 rounded-full bg-amber-500 px-2.5 py-1 text-[11px] font-bold text-white shadow-sm",
            className,
          )}
        >
          <Award className="size-3.5" />
          منتخب اول کشاورز
        </span>
      );
    }
    return (
      <Award
        className={cn(iconClass, "shrink-0 text-amber-500", className)}
        aria-label="تأمین‌کننده منتخب اول کشاورز"
      />
    );
  }

  if (level >= 3) {
    if (showLabel) {
      return (
        <span
          className={cn(
            "inline-flex items-center gap-1 rounded-full bg-sky-600 px-2.5 py-1 text-[11px] font-bold text-white shadow-sm",
            className,
          )}
        >
          <ShieldCheck className="size-3.5" />
          تأمین‌کننده فعال
        </span>
      );
    }
    return (
      <ShieldCheck
        className={cn(iconClass, "shrink-0 text-sky-600", className)}
        aria-label="تأمین‌کننده فعال"
      />
    );
  }

  if (showLabel) {
    return (
      <span
        className={cn(
          "inline-flex items-center gap-1 rounded-full bg-emerald-600 px-2.5 py-1 text-[11px] font-bold text-white shadow-sm",
          className,
        )}
      >
        <BadgeCheck className="size-3.5" />
        {label}
      </span>
    );
  }

  return (
    <BadgeCheck
      className={cn(iconClass, "shrink-0 text-emerald-600", className)}
      aria-label="تأمین‌کننده تأییدشده"
    />
  );
};

import { BadgeCheck, ShieldCheck } from "lucide-react";

import { cn } from "@/lib/utils";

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
  if (level < 1) return null;

  const iconClass = size === "md" ? "size-5" : "size-4";

  if (level >= 2) {
    if (showLabel) {
      return (
        <span
          className={cn(
            "inline-flex items-center gap-1 rounded-full bg-emerald-600 px-2.5 py-1 text-[11px] font-bold text-white shadow-sm",
            className,
          )}
        >
          <ShieldCheck className="size-3.5" />
          هویت تأییدشده
        </span>
      );
    }
    return (
      <ShieldCheck
        className={cn(iconClass, "shrink-0 text-emerald-600", className)}
        aria-label="سطح ۲ — هویت تأییدشده"
      />
    );
  }

  if (showLabel) {
    return (
      <span
        className={cn(
          "inline-flex items-center gap-1 rounded-full bg-white/95 px-2.5 py-1 text-[11px] font-bold text-primary shadow-sm",
          className,
        )}
      >
        <BadgeCheck className="size-3.5" />
        تأمین‌کننده تأییدشده
      </span>
    );
  }

  return (
    <BadgeCheck
      className={cn(iconClass, "shrink-0 text-secondary", className)}
      aria-label="سطح ۱ — تأمین‌کننده تأییدشده"
    />
  );
};

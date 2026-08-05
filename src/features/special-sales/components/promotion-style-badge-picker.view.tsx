"use client";

import { cn } from "@/lib/utils";
import {
  getPromotionStyleBadgeOption,
  type PromotionStyleBadgeOption,
} from "@/features/special-sales/promotion-style-badge";

type PromotionStyleBadgePickerProps = {
  value: string | null;
  options: PromotionStyleBadgeOption[];
  onChange: (value: string) => void;
  disabled?: boolean;
  className?: string;
};

export const PromotionStyleBadgePicker = ({
  value,
  options,
  onChange,
  disabled = false,
  className,
}: PromotionStyleBadgePickerProps) => {
  if (options.length === 0) {
    return (
      <p className="text-xs text-muted-foreground">
        هنوز برچسب فروش ویژه‌ای تعریف نشده است.
      </p>
    );
  }

  return (
    <div className={cn("grid gap-2", className)}>
      {options.map((option) => {
        const active = value === option.value;
        const Icon = option.icon;
        return (
          <button
            key={option.value}
            type="button"
            disabled={disabled}
            onClick={() => onChange(option.value)}
            className={cn(
              "flex items-center justify-between gap-3 rounded-xl border px-3 py-2.5 text-right transition",
              active
                ? "border-primary bg-primary/5 ring-1 ring-primary/15"
                : "border-border hover:border-primary/25",
              disabled && "cursor-not-allowed opacity-60",
            )}
          >
            <span
              className={cn(
                "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-bold",
                option.className,
              )}
            >
              <Icon size={12} className={cn(option.value === "FEATURED" && "fill-current")} />
              {option.label}
            </span>
            <span
              className={cn(
                "size-4 rounded-full border",
                active ? "border-primary bg-primary" : "border-muted-foreground/30",
              )}
            />
          </button>
        );
      })}
    </div>
  );
};

export const resolvePromotionStyleBadgeLabel = (
  value: string | null | undefined,
  options: PromotionStyleBadgeOption[],
) => getPromotionStyleBadgeOption(value, options)?.label ?? null;

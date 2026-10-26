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
    <div
      className={cn(
        "grid max-h-52 grid-cols-3 gap-2 overflow-y-auto overscroll-contain pe-0.5",
        className,
      )}
    >
      {options.map((option) => {
        const active = value === option.value;
        const Icon = option.icon;
        return (
          <button
            key={option.value}
            type="button"
            disabled={disabled}
            onClick={() => onChange(option.value)}
            aria-pressed={active}
            title={option.label}
            className={cn(
              "flex min-w-0 flex-col items-center gap-1.5 rounded-xl border px-1.5 py-2.5 text-center transition",
              active
                ? "border-primary bg-primary/5 ring-1 ring-primary/20"
                : "border-border bg-background hover:border-primary/30",
              disabled && "cursor-not-allowed opacity-60",
            )}
          >
            <span
              className={cn(
                "flex size-9 shrink-0 items-center justify-center rounded-full shadow-sm",
                option.className,
              )}
            >
              <Icon
                size={16}
                className={cn(option.value === "FEATURED" && "fill-current")}
                aria-hidden
              />
            </span>
            <span className="line-clamp-2 w-full text-[10px] font-semibold leading-tight text-foreground">
              {option.label}
            </span>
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

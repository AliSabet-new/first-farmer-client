"use client";

import { ChevronLeft, MapPin } from "lucide-react";

import { Shimmer } from "@/components/ui/shimmer";
import { cn } from "@/lib/utils";

import type { MobileSearchPickerRowProps } from "@/components/mobile-search-picker/types";

export const MobileSearchPickerRow = ({
  label,
  value,
  placeholder,
  onClick,
  disabled = false,
  isLoading = false,
  required = false,
  icon,
}: MobileSearchPickerRowProps) => {
  const hasValue = Boolean(value);

  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      dir="rtl"
      className={cn(
        "flex w-full items-center gap-3 rounded-2xl border bg-white p-4 text-right shadow-sm transition active:scale-[0.99]",
        disabled
          ? "cursor-not-allowed border-gray-100 opacity-60"
          : "border-gray-100 hover:border-emerald-200 active:bg-gray-50/80",
        hasValue && !disabled && "border-emerald-100",
      )}
    >
      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
        {icon ?? <MapPin className="h-5 w-5" />}
      </div>

      <div className="min-w-0 flex-1">
        <p className="flex items-center gap-1 text-xs font-medium text-gray-500">
          {required ? <span className="text-destructive">*</span> : null}
          <span>{label}</span>
        </p>
        {isLoading ? (
          <Shimmer className="mt-1.5 h-4 w-32" aria-hidden />
        ) : (
          <p
            className={cn(
              "mt-0.5 truncate font-semibold",
              hasValue ? "text-sm text-gray-900" : "text-[0.8125rem] text-gray-400",
            )}
          >
            {value ?? placeholder}
          </p>
        )}
      </div>

      <ChevronLeft className="h-5 w-5 shrink-0 text-gray-300" />
    </button>
  );
};

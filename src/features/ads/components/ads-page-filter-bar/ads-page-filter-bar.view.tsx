"use client";

import type { MouseEvent } from "react";
import { ListFilter, MapPin, X, Zap } from "lucide-react";

import { cn } from "@/lib/utils";

type AdsPageFilterBarProps = {
  locationLabel?: string | null;
  onLocationClick: () => void;
  onClearLocation?: () => void;
  onOpenFilters: () => void;
  onClearFilters?: () => void;
  activeFilterCount: number;
  quickSaleActive: boolean;
  onQuickSaleToggle: () => void;
  showQuickSale: boolean;
  ariaLabel?: string;
};

export const AdsPageFilterBar = ({
  locationLabel,
  onLocationClick,
  onClearLocation,
  onOpenFilters,
  onClearFilters,
  activeFilterCount,
  quickSaleActive,
  onQuickSaleToggle,
  showQuickSale,
  ariaLabel = "فیلترهای آگهی",
}: AdsPageFilterBarProps) => {
  const placeName = locationLabel?.trim() || "همه ایران";
  const hasActiveLocation = Boolean(onClearLocation);
  const hasActiveFilters = activeFilterCount > 0;
  const canClearFilters = hasActiveFilters && Boolean(onClearFilters);

  const stopAndClear =
    (clear?: () => void) => (event: MouseEvent<HTMLButtonElement>) => {
      event.preventDefault();
      event.stopPropagation();
      clear?.();
    };

  return (
    <section
      className="flex items-center justify-between gap-2 px-3 py-2 text-xs text-gray-500"
      aria-label={ariaLabel}
      dir="rtl"
    >
      {/* RTL: filter + quick-sale on the right — pill control */}
      <div className="flex min-w-0 flex-1 items-center gap-2 overflow-x-auto scrollbar-none">
        <div
          className={cn(
            "inline-flex shrink-0 items-stretch overflow-hidden rounded-full border transition",
            hasActiveFilters
              ? "border-emerald-300 bg-emerald-50 shadow-sm"
              : "border-transparent bg-transparent",
          )}
        >
          <button
            type="button"
            onClick={onOpenFilters}
            className={cn(
              "inline-flex items-center gap-1.5 whitespace-nowrap px-2.5 py-1.5 font-semibold transition",
              hasActiveFilters
                ? "text-emerald-800 hover:bg-emerald-100/70"
                : "rounded-full px-1.5 py-1 font-medium text-emerald-700 hover:text-emerald-800",
            )}
            aria-label={
              hasActiveFilters
                ? `فیلترها، ${activeFilterCount.toLocaleString("fa-IR")} مورد فعال`
                : "فیلترها"
            }
          >
            <ListFilter size={15} className="shrink-0" />
            <span>فیلترها</span>
            {hasActiveFilters ? (
              <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-emerald-600 px-1.5 text-[10px] font-bold text-white">
                {activeFilterCount.toLocaleString("fa-IR")}
              </span>
            ) : null}
          </button>

          {canClearFilters ? (
            <>
              <span
                className="my-1.5 w-px shrink-0 self-stretch bg-emerald-200"
                aria-hidden
              />
              <button
                type="button"
                onClick={stopAndClear(onClearFilters)}
                className="inline-flex items-center gap-1 whitespace-nowrap px-2.5 py-1.5 text-[11px] font-semibold text-emerald-700 transition hover:bg-emerald-100/80 hover:text-emerald-900"
                aria-label="پاک کردن همه فیلترها"
              >
                <X size={13} strokeWidth={2.5} className="shrink-0" />
                پاک کردن
              </button>
            </>
          ) : null}
        </div>

        {showQuickSale ? (
          <button
            type="button"
            onClick={onQuickSaleToggle}
            className={cn(
              "inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border px-2.5 py-1.5 text-[11px] font-semibold transition",
              quickSaleActive
                ? "border-gray-500 bg-gray-800 text-white shadow-sm"
                : "border-gray-200 bg-white text-gray-700 hover:bg-gray-50",
            )}
          >
            <Zap
              size={14}
              className={cn(
                "shrink-0 text-gray-400",
                quickSaleActive && "fill-white text-white",
              )}
            />
            فوری
          </button>
        ) : null}
      </div>

      {/* RTL: location on the left — simple text control */}
      <div className="inline-flex max-w-[48%] shrink-0 items-center gap-0.5">
        <button
          type="button"
          onClick={onLocationClick}
          className="inline-flex min-w-0 items-center gap-1 whitespace-nowrap px-1 py-1 font-medium text-gray-600 transition hover:text-gray-800"
          aria-label={`موقعیت: ${placeName}`}
        >
          <MapPin size={15} className="shrink-0 text-gray-500" />
          <span className="min-w-0 truncate">
            موقعیت:{" "}
            <span className="font-semibold text-red-600">{placeName}</span>
          </span>
        </button>
        {hasActiveLocation ? (
          <button
            type="button"
            onClick={stopAndClear(onClearLocation)}
            className="inline-flex size-5 shrink-0 items-center justify-center text-gray-400 transition hover:text-gray-700"
            aria-label="پاک کردن موقعیت"
          >
            <X size={12} strokeWidth={2.5} />
          </button>
        ) : null}
      </div>
    </section>
  );
};

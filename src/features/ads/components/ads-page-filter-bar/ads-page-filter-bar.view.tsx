"use client";

import { ListFilter, MapPinned, Zap } from "lucide-react";

import { cn } from "@/lib/utils";

type AdsPageFilterBarProps = {
  locationLabel?: string | null;
  onLocationClick: () => void;
  onOpenFilters: () => void;
  activeFilterCount: number;
  quickSaleActive: boolean;
  onQuickSaleToggle: () => void;
  showQuickSale: boolean;
  ariaLabel?: string;
};

export const AdsPageFilterBar = ({
  locationLabel,
  onLocationClick,
  onOpenFilters,
  activeFilterCount,
  quickSaleActive,
  onQuickSaleToggle,
  showQuickSale,
  ariaLabel = "فیلترهای آگهی",
}: AdsPageFilterBarProps) => {
  return (
    <section
      className="flex items-center justify-between gap-3 px-4 py-2 text-xs text-gray-500"
      aria-label={ariaLabel}
      dir="rtl"
    >
      {/* RTL: this cluster sits on the right — filter replaces the old sort slot. */}
      <div className="flex min-w-0 flex-1 items-center gap-3 overflow-x-auto scrollbar-none">
        <button
          type="button"
          onClick={onOpenFilters}
          className="relative inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap font-medium text-emerald-700 transition hover:text-emerald-800"
        >
          <ListFilter size={16} className="shrink-0" />
          فیلترها
          {activeFilterCount > 0 ? (
            <span className="flex h-4 min-w-4 items-center justify-center rounded-full bg-red-500 px-1 text-[9px] font-bold text-white">
              {activeFilterCount.toLocaleString("fa-IR")}
            </span>
          ) : null}
        </button>

        {showQuickSale ? (
          <button
            type="button"
            onClick={onQuickSaleToggle}
            className={cn(
              "inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border px-2.5 py-1 text-[11px] font-semibold transition",
              quickSaleActive
                ? "border-gray-400 bg-gray-700 text-white"
                : "border-gray-200 bg-gray-50 text-gray-700 hover:bg-gray-100",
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

      {/* RTL: location sits on the left — former filter button slot. */}
      <button
        type="button"
        onClick={onLocationClick}
        className="inline-flex max-w-[42%] shrink-0 items-center gap-1.5 whitespace-nowrap font-medium text-gray-600 transition hover:text-gray-800"
      >
        <MapPinned size={16} className="shrink-0 text-emerald-600" />
        <span className="truncate">{locationLabel?.trim() || "همه ایران"}</span>
      </button>
    </section>
  );
};

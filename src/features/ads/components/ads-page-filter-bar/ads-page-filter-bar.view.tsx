"use client";

import {
  ArrowDownWideNarrow,
  Layers,
  ListFilter,
  MapPinned,
  Zap,
} from "lucide-react";

import { cn } from "@/lib/utils";

type AdsPageFilterBarProps = {
  locationLabel?: string | null;
  categoryLabel?: string | null;
  onLocationClick: () => void;
  onCategoryClick: () => void;
  onOpenFilters: () => void;
  activeFilterCount: number;
  quickSaleActive: boolean;
  onQuickSaleToggle: () => void;
  showQuickSale: boolean;
};

export const AdsPageFilterBar = ({
  locationLabel,
  categoryLabel,
  onLocationClick,
  onCategoryClick,
  onOpenFilters,
  activeFilterCount,
  quickSaleActive,
  onQuickSaleToggle,
  showQuickSale,
}: AdsPageFilterBarProps) => {
  return (
    <section
      className="flex items-center justify-between gap-3 px-4 py-2 text-xs text-gray-500"
      aria-label="فیلترهای آگهی"
    >
      <div className="flex min-w-0 flex-1 items-center gap-4 overflow-x-auto scrollbar-none">
        <span className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap text-gray-600">
          <ArrowDownWideNarrow size={16} className="shrink-0 text-gray-400" />
          جدیدترین
        </span>

        {locationLabel ? (
          <button
            type="button"
            onClick={onLocationClick}
            className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap transition hover:text-gray-700"
          >
            <MapPinned size={16} className="shrink-0 text-gray-400" />
            {locationLabel}
          </button>
        ) : null}

        {categoryLabel ? (
          <button
            type="button"
            onClick={onCategoryClick}
            className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap transition hover:text-gray-700"
          >
            <Layers size={16} className="shrink-0 text-gray-400" />
            {categoryLabel}
          </button>
        ) : null}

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
            <Zap size={14} className={cn("shrink-0 text-gray-400", quickSaleActive && "fill-white text-white")} />
            فوری
          </button>
        ) : null}
      </div>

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
    </section>
  );
};

"use client";

import { cn } from "@/lib/utils";
import { Shimmer } from "@/components/ui/shimmer";

import type { MarketPriceCategory } from "@/features/prices/api/market-price.types";

type PriceCategoryChipsProps = {
  categories: MarketPriceCategory[];
  selectedCategoryId: number | null;
  onSelect: (categoryId: number | null) => void;
};

export const PriceCategoryChips = ({
  categories,
  selectedCategoryId,
  onSelect,
}: PriceCategoryChipsProps) => {
  if (categories.length === 0) return null;

  return (
    <div className="flex gap-1.5 overflow-x-auto px-4 pb-2 scrollbar-hide" dir="rtl">
      <button
        type="button"
        onClick={() => onSelect(null)}
        className={cn(
          "shrink-0 rounded-full border px-3 py-1.5 text-xs transition-colors",
          selectedCategoryId == null
            ? "border-emerald-600 bg-emerald-600 font-medium text-white"
            : "border-gray-200 bg-white text-gray-600 hover:bg-gray-50",
        )}
      >
        همه
      </button>

      {categories.map((category) => {
        const isSelected = selectedCategoryId === category.id;

        return (
          <button
            key={category.id}
            type="button"
            onClick={() => onSelect(category.id)}
            className={cn(
              "shrink-0 rounded-full border px-3 py-1.5 text-xs transition-colors",
              isSelected
                ? "border-emerald-600 bg-emerald-600 font-medium text-white"
                : "border-gray-200 bg-white text-gray-600 hover:bg-gray-50",
            )}
          >
            {category.name}
          </button>
        );
      })}
    </div>
  );
};

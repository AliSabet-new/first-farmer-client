"use client";

import { cn } from "@/lib/utils";
import { Shimmer } from "@/components/ui/shimmer";

import type { BlogCategoryApiItem } from "@/features/blog/api/blog.types";

type BlogCategoryChipsProps = {
  categories: BlogCategoryApiItem[];
  selectedCategoryId: number | null;
  onSelect: (categoryId: number | null) => void;
  loading?: boolean;
};

export const BlogCategoryChips = ({
  categories,
  selectedCategoryId,
  onSelect,
  loading = false,
}: BlogCategoryChipsProps) => {
  if (loading) {
    return (
      <div className="flex gap-1.5 overflow-x-auto px-4 pb-2 scrollbar-hide" dir="rtl">
        {Array.from({ length: 5 }).map((_, index) => (
          <Shimmer key={index} className="h-9 w-20 shrink-0 rounded-full" delayMs={index * 40} />
        ))}
      </div>
    );
  }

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
            onClick={() => onSelect(isSelected ? null : category.id)}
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

"use client";

import { cn } from "@/lib/utils";
import { Shimmer } from "@/components/ui/shimmer";

import type { BlogTagApiItem } from "@/features/blog/api/blog.types";

type BlogTagChipsProps = {
  tags: BlogTagApiItem[];
  selectedTagSlug: string | null;
  onSelect: (tagSlug: string | null) => void;
  loading?: boolean;
};

export const BlogTagChips = ({ tags, selectedTagSlug, onSelect, loading = false }: BlogTagChipsProps) => {
  if (loading) {
    return (
      <div className="flex gap-1.5 overflow-x-auto px-4 pb-2 scrollbar-hide" dir="rtl">
        {Array.from({ length: 5 }).map((_, index) => (
          <Shimmer key={index} className="h-9 w-20 shrink-0 rounded-full" delayMs={index * 40} />
        ))}
      </div>
    );
  }

  if (tags.length === 0) return null;

  return (
    <div className="flex gap-1.5 overflow-x-auto px-4 pb-2 scrollbar-hide" dir="rtl">
      <button
        type="button"
        onClick={() => onSelect(null)}
        className={cn(
          "shrink-0 rounded-full border px-3 py-1.5 text-xs transition-colors",
          selectedTagSlug == null
            ? "border-emerald-600 bg-emerald-600 font-medium text-white"
            : "border-gray-200 bg-white text-gray-600 hover:bg-gray-50",
        )}
      >
        همه
      </button>

      {tags.map((tag) => {
        const isSelected = selectedTagSlug === tag.slug;

        return (
          <button
            key={tag.id}
            type="button"
            onClick={() => onSelect(isSelected ? null : tag.slug)}
            className={cn(
              "shrink-0 rounded-full border px-3 py-1.5 text-xs transition-colors",
              isSelected
                ? "border-emerald-600 bg-emerald-600 font-medium text-white"
                : "border-gray-200 bg-white text-gray-600 hover:bg-gray-50",
            )}
          >
            {tag.name}
          </button>
        );
      })}
    </div>
  );
};

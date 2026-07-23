"use client";

import { useEffect, useRef, type ReactNode } from "react";

import { cn } from "@/lib/utils";
import { Shimmer } from "@/components/ui/shimmer";

import type { BlogTagApiItem } from "@/features/blog/api/blog.types";

type BlogTagChipsProps = {
  tags: BlogTagApiItem[];
  selectedTagSlug: string | null;
  onSelect: (tagSlug: string | null) => void;
  loading?: boolean;
  extras?: ReactNode;
};

export const BlogTagChips = ({
  tags,
  selectedTagSlug,
  onSelect,
  loading = false,
  extras,
}: BlogTagChipsProps) => {
  const scrollRef = useRef<HTMLDivElement>(null);

  // Keep horizontal scroll with a hidden scrollbar; map vertical wheel to
  // horizontal on desktop (touch already scrolls natively).
  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;

    const handleWheel = (event: WheelEvent) => {
      if (event.deltaY === 0) return;
      if (el.scrollWidth <= el.clientWidth) return;
      event.preventDefault();
      el.scrollLeft += event.deltaY;
    };

    el.addEventListener("wheel", handleWheel, { passive: false });
    return () => el.removeEventListener("wheel", handleWheel);
  }, [loading, tags.length]);

  if (loading) {
    return (
      <div className="flex items-center gap-2 px-3 pb-1.5 pt-1" dir="rtl">
        <div
          ref={scrollRef}
          className="flex min-w-0 flex-1 items-center gap-1.5 overflow-x-auto scrollbar-none"
        >
          {Array.from({ length: 5 }).map((_, index) => (
            <Shimmer key={index} className="h-8 w-16 shrink-0 rounded-full" delayMs={index * 40} />
          ))}
        </div>
      </div>
    );
  }

  if (tags.length === 0 && !extras) return null;

  return (
    <div className="flex items-center gap-2 px-3 pb-1.5 pt-1" dir="rtl">
      <div
        ref={scrollRef}
        className="flex min-w-0 flex-1 items-center gap-1.5 overflow-x-auto overscroll-x-contain scrollbar-none"
      >
        <button
          type="button"
          onClick={() => onSelect(null)}
          className={cn(
            "shrink-0 rounded-full border px-3 py-1.5 text-[11px] font-medium transition-colors",
            selectedTagSlug == null
              ? "border-emerald-600 bg-emerald-600 text-white shadow-sm"
              : "border-gray-200/90 bg-white text-gray-600 hover:border-gray-300 hover:bg-gray-50",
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
                "shrink-0 rounded-full border px-3 py-1.5 text-[11px] font-medium transition-colors",
                isSelected
                  ? "border-emerald-600 bg-emerald-600 text-white shadow-sm"
                  : "border-gray-200/90 bg-white text-gray-600 hover:border-gray-300 hover:bg-gray-50",
              )}
            >
              {tag.name}
            </button>
          );
        })}
      </div>

      {extras}
    </div>
  );
};

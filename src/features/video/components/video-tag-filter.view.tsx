"use client";

import { cn } from "@/lib/utils";
import { Shimmer } from "@/components/ui/shimmer";

import type { VideoTagOption } from "@/features/video/api/use-video-tags.api";

type VideoTagFilterProps = {
  tags: VideoTagOption[];
  selectedSlugs: string[];
  onChange: (slugs: string[]) => void;
  loading?: boolean;
};

export const VideoTagFilter = ({ tags, selectedSlugs, onChange, loading = false }: VideoTagFilterProps) => {
  const toggle = (slug: string) => {
    onChange(
      selectedSlugs.includes(slug)
        ? selectedSlugs.filter((item) => item !== slug)
        : [...selectedSlugs, slug],
    );
  };

  if (loading) {
    return (
      <div className="flex gap-2 overflow-x-auto px-3 py-2 scrollbar-none" dir="rtl">
        {Array.from({ length: 5 }).map((_, index) => (
          <Shimmer key={index} className="h-8 w-16 shrink-0 rounded-full bg-gray-800" delayMs={index * 40} />
        ))}
      </div>
    );
  }

  if (tags.length === 0) return null;

  return (
    <div className="border-b border-white/5 bg-black/95 backdrop-blur-md" dir="rtl">
      <div className="flex items-center gap-2 overflow-x-auto px-3 py-2.5 scrollbar-none">
        <button
          type="button"
          onClick={() => onChange([])}
          className={cn(
            "shrink-0 rounded-full px-3 py-1.5 text-xs font-medium transition-colors",
            selectedSlugs.length === 0
              ? "bg-emerald-600 text-white"
              : "bg-gray-900 text-gray-400 hover:bg-gray-800 hover:text-gray-200",
          )}
        >
          همه
        </button>

        {tags.map((tag) => {
          const selected = selectedSlugs.includes(tag.slug);
          return (
            <button
              key={tag.id}
              type="button"
              onClick={() => toggle(tag.slug)}
              className={cn(
                "shrink-0 rounded-full px-3 py-1.5 text-xs font-medium transition-colors",
                selected
                  ? "bg-emerald-600 text-white"
                  : "bg-gray-900 text-gray-400 hover:bg-gray-800 hover:text-gray-200",
              )}
            >
              {tag.name}
            </button>
          );
        })}
      </div>

      {selectedSlugs.length > 0 ? (
        <p className="px-3 pb-2 text-[10px] text-gray-500">
          {selectedSlugs.length.toLocaleString("fa-IR")} برچسب انتخاب‌شده — ویدیوهای دارای هر یک از این برچسب‌ها
        </p>
      ) : null}
    </div>
  );
};

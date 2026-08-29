"use client";

import { useEffect, useRef } from "react";
import { ChevronLeft } from "lucide-react";

import type { BlogTagApiItem } from "@/features/blog/api/blog.types";
import { sortMagazineTags } from "@/features/blog/blog-tag.helpers";
import { getBlogTagIcon } from "@/features/blog/components/blog-tag-icon.utils";

type BlogTagFilterStripProps = {
  tags: BlogTagApiItem[];
  onSelectTag: (slug: string) => void;
};

export const BlogTagFilterStrip = ({ tags, onSelectTag }: BlogTagFilterStripProps) => {
  const scrollRef = useRef<HTMLDivElement>(null);

  const visibleTags = sortMagazineTags(tags).filter(
    (tag) => (tag.postCount ?? 0) > 0 || Boolean(tag.coverImageUrl),
  );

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
  }, [visibleTags.length]);

  if (visibleTags.length === 0) return null;

  return (
    <section className="border-b border-gray-100 bg-[#fafaf4] pb-3 pt-1" id="blog-tag-filter">
      <div
        ref={scrollRef}
        data-tag-scroll
        className="flex gap-2.5 overflow-x-auto px-4 pb-0.5 scrollbar-none"
      >
        {visibleTags.map((tag) => {
          const { Icon, className } = getBlogTagIcon(tag);

          return (
            <button
              key={tag.id}
              type="button"
              onClick={() => onSelectTag(tag.slug)}
              className="flex min-w-[76px] shrink-0 flex-col items-center rounded-xl border border-gray-200 bg-white px-2 py-2.5 transition-colors hover:bg-gray-50"
            >
              <Icon className={`mb-1.5 size-6 ${className}`} strokeWidth={2} />
              <span className="line-clamp-1 w-full text-center text-[11px] font-medium text-gray-700">
                {tag.name}
              </span>
              <span className="mt-1 flex items-center gap-0.5 text-[10px] text-gray-400">
                همه
                <ChevronLeft className="size-3" />
              </span>
            </button>
          );
        })}
      </div>
    </section>
  );
};

"use client";

import { useEffect, useRef } from "react";

import { cn } from "@/lib/utils";

import type { BlogTagApiItem } from "@/features/blog/api/blog.types";

type BlogMagazineChipsProps = {
  tags: BlogTagApiItem[];
  selectedChip: string | null;
  onSelect: (slug: string | null) => void;
  stickyTop?: number;
};

export const BlogMagazineChips = ({
  tags,
  selectedChip,
  onSelect,
  stickyTop = 0,
}: BlogMagazineChipsProps) => {
  const scrollRef = useRef<HTMLDivElement>(null);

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
  }, [tags.length]);

  return (
    <div
      className="sticky z-[190] border-b border-border/50 bg-muted px-4 py-3"
      style={{ top: stickyTop }}
    >
      <div
        ref={scrollRef}
        className="flex items-center gap-2 overflow-x-auto scrollbar-none"
      >
        <button
          type="button"
          aria-pressed={selectedChip == null}
          onClick={() => onSelect(null)}
          className={cn(
            "shrink-0 rounded-full px-4 py-1.5 text-[13px] font-semibold whitespace-nowrap transition-colors",
            selectedChip == null
              ? "bg-secondary text-secondary-foreground"
              : "border border-border bg-card text-muted-foreground",
          )}
        >
          همه موضوعات
        </button>
        {tags.map((tag) => {
          const selected = selectedChip === tag.slug;
          return (
            <button
              key={tag.id}
              type="button"
              aria-pressed={selected}
              onClick={() => onSelect(tag.slug)}
              className={cn(
                "shrink-0 rounded-full px-4 py-1.5 text-[13px] font-semibold whitespace-nowrap transition-colors",
                selected
                  ? "bg-secondary text-secondary-foreground"
                  : "border border-border bg-card text-muted-foreground",
              )}
            >
              {tag.name}
            </button>
          );
        })}
      </div>
    </div>
  );
};

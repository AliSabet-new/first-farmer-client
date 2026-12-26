"use client";

import { useEffect, useRef } from "react";

import { cn } from "@/lib/utils";

import type { BlogTagApiItem } from "@/features/blog/api/blog.types";
import { sortStoryTags } from "@/features/blog/blog-tag.helpers";
import { BlogCover } from "@/features/blog/components/blog-cover.view";
import { getBlogTagIcon } from "@/features/blog/components/blog-tag-icon.utils";

type BlogTagStoriesProps = {
  tags: BlogTagApiItem[];
  onSelectTag: (slug: string) => void;
};

const toFaDigits = (value: number) =>
  new Intl.NumberFormat("fa-IR", { useGrouping: false }).format(value);

const badgeLabel = (count: number) =>
  count > 99 ? "۹۹+" : toFaDigits(count);

export const BlogTagStories = ({ tags, onSelectTag }: BlogTagStoriesProps) => {
  const scrollRef = useRef<HTMLDivElement>(null);

  const visibleTags = sortStoryTags(tags).filter(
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
    <section className="px-4 pt-4">
      <div
        ref={scrollRef}
        className="flex items-start gap-3 overflow-x-auto pb-1 pt-1.5 scrollbar-none"
      >
        {visibleTags.map((tag) => {
          const todayCount = tag.todayCount ?? 0;
          const { Icon } = getBlogTagIcon(tag);
          const imageSrc = tag.coverImageUrl || tag.iconUrl;

          return (
            <button
              key={tag.id}
              type="button"
              onClick={() => onSelectTag(tag.slug)}
              aria-label={
                todayCount > 0
                  ? `${tag.name}، ${badgeLabel(todayCount)} مطلب امروز`
                  : tag.name
              }
              className="flex w-16 shrink-0 flex-col items-center gap-1.5"
            >
              <span className="relative">
                <span
                  className={cn(
                    "block size-14 rounded-full p-0.5 ring-2",
                    todayCount > 0 ? "ring-secondary" : "ring-primary",
                  )}
                >
                  <span className="relative block size-full overflow-hidden rounded-full bg-muted">
                    {imageSrc ? (
                      <BlogCover src={imageSrc} sizes="56px" />
                    ) : (
                      <span className="flex size-full items-center justify-center">
                        <Icon className="size-5 text-primary" strokeWidth={1.8} />
                      </span>
                    )}
                  </span>
                </span>

                {todayCount > 0 ? (
                  <span className="absolute -left-1 -top-1 z-10 inline-flex h-5 min-w-5 items-center justify-center rounded-full border-2 border-background bg-red-600 px-1.5 text-[11px] font-semibold leading-none text-white">
                    {badgeLabel(todayCount)}
                  </span>
                ) : null}
              </span>

              <span className="line-clamp-1 w-full text-center text-[12px] font-medium leading-tight text-foreground">
                {tag.name}
              </span>
            </button>
          );
        })}
      </div>
    </section>
  );
};

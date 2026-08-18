"use client";

import type { CSSProperties } from "react";

import { Link } from "@/components/link";
import { articleDetailPath } from "@/features/articles/api/article.utils";
import { ARTICLE_BLOG_PRIORITY } from "@/features/articles/article-priority.constants";
import { cn } from "@/lib/utils";

import type { NewsRotatorProps } from "@/features/home/components/landing-news/components/news-rotator/types";

const typeBadgeClass = (priority: number | null) => {
  switch (priority) {
    case ARTICLE_BLOG_PRIORITY.BREAKING:
      return "bg-rose-500/10 text-rose-700 ring-rose-500/15 group-hover/item:bg-rose-500/15 group-hover/item:text-rose-800";
    case ARTICLE_BLOG_PRIORITY.WARNING:
      return "bg-amber-500/10 text-amber-800 ring-amber-500/20 group-hover/item:bg-amber-500/15";
    case ARTICLE_BLOG_PRIORITY.IMPORTANT:
      return "bg-blue-500/10 text-blue-700 ring-blue-500/15 group-hover/item:bg-blue-500/15";
    case ARTICLE_BLOG_PRIORITY.NOTICE:
      return "bg-slate-500/10 text-slate-700 ring-slate-500/15 group-hover/item:bg-slate-500/15";
    case ARTICLE_BLOG_PRIORITY.SPECIAL:
    case ARTICLE_BLOG_PRIORITY.TODAY_SPECIAL:
      return "bg-emerald-500/10 text-emerald-700 ring-emerald-500/15 group-hover/item:bg-emerald-500/15 group-hover/item:text-emerald-800";
    default:
      return "bg-muted text-muted-foreground ring-border/60";
  }
};

export const NewsRotator = ({ items }: NewsRotatorProps) => {
  if (items.length === 0) return null;

  // Slower pace so titles are readable (~5s per item, min 24s per loop)
  const durationSec = Math.max(24, items.length * 5);
  const loopItems = [...items, ...items];

  return (
    <div className="group relative overflow-hidden border-y border-border/60 bg-muted/25">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-y-0 start-0 z-10 w-8 bg-linear-to-l from-background to-transparent"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute inset-y-0 end-0 z-10 w-8 bg-linear-to-r from-background to-transparent"
      />

      <div
        className="flex w-max items-center gap-6 py-2.5 motion-safe:animate-[news-marquee_20s_linear_infinite] motion-safe:group-hover:[animation-play-state:paused]"
        style={{ animationDuration: `${durationSec}s` } satisfies CSSProperties}
        dir="rtl"
      >
        {loopItems.map((item, index) => (
          <Link
            key={`${item.id}-${index}`}
            href={articleDetailPath(item.id)}
            className="group/item inline-flex shrink-0 items-center gap-2.5 text-[13px] font-semibold text-foreground/85 transition-colors hover:text-primary"
          >
            {item.type ? (
              <span
                className={cn(
                  "inline-flex shrink-0 items-center rounded-full px-2 py-0.5 text-[10px] font-bold tracking-wide ring-1 transition-colors",
                  typeBadgeClass(item.blogPriority),
                )}
              >
                {item.type}
              </span>
            ) : null}
            <span className="whitespace-nowrap">{item.title}</span>
            <span
              aria-hidden
              className="size-1 shrink-0 rounded-full bg-primary/50"
            />
          </Link>
        ))}
      </div>
    </div>
  );
};

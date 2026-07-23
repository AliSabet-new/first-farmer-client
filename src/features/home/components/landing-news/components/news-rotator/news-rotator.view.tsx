"use client";

import type { CSSProperties } from "react";

import { Link } from "@/components/link";
import { articleDetailPath } from "@/features/articles/api/article.utils";

import type { NewsRotatorProps } from "@/features/home/components/landing-news/components/news-rotator/types";

export const NewsRotator = ({ items }: NewsRotatorProps) => {
  if (items.length === 0) return null;

  // Slower pace so titles are readable (~4s per item, min 20s per loop)
  const durationSec = Math.max(20, items.length * 4);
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
        className="flex w-max items-center gap-4 py-2.5 motion-safe:animate-[news-marquee_20s_linear_infinite] motion-safe:group-hover:[animation-play-state:paused]"
        style={{ animationDuration: `${durationSec}s` } satisfies CSSProperties}
        dir="rtl"
      >
        {loopItems.map((item, index) => (
          <Link
            key={`${item.id}-${index}`}
            href={articleDetailPath(item.id)}
            className="group/item inline-flex shrink-0 items-center gap-2.5 text-[13px] font-semibold text-foreground/85 transition-colors hover:text-primary"
          >
            {item.tag ? (
              <span className="inline-flex shrink-0 items-center rounded-full bg-emerald-500/10 px-2 py-0.5 text-[10px] font-bold tracking-wide text-emerald-700 ring-1 ring-emerald-500/15 transition-colors group-hover/item:bg-emerald-500/15 group-hover/item:text-emerald-800">
                {item.tag.name}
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

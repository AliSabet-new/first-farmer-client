"use client";

import type { CSSProperties } from "react";
import { Zap } from "lucide-react";

import { Link } from "@/components/link";
import { articleDetailPath } from "@/features/articles/api/article.utils";
import type { ArticleFeedItem } from "@/features/articles/api/article.types";
import type { BlogPostItem } from "@/features/blog/api/blog.types";
import { blogPostDetailPath } from "@/features/blog/api/blog.utils";
import { cn } from "@/lib/utils";

type BreakingItem = {
  id: number;
  title: string;
  href: string;
};

type BlogBreakingNewsProps = {
  headlines?: ArticleFeedItem[];
  fallbackPosts?: BlogPostItem[];
  className?: string;
  /** Edge-to-edge strip (no side radius/margin) */
  fullBleed?: boolean;
};

const toBreakingItems = (
  headlines: ArticleFeedItem[],
  fallbackPosts: BlogPostItem[],
): BreakingItem[] => {
  if (headlines.length > 0) {
    return headlines.slice(0, 8).map((item) => ({
      id: item.id,
      title: item.title,
      href: articleDetailPath(item.id),
    }));
  }

  return fallbackPosts.slice(0, 8).map((item) => ({
    id: item.id,
    title: item.title,
    href: blogPostDetailPath(item.id),
  }));
};

export const BlogBreakingNews = ({
  headlines = [],
  fallbackPosts = [],
  className,
  fullBleed = false,
}: BlogBreakingNewsProps) => {
  const items = toBreakingItems(headlines, fallbackPosts);

  if (items.length === 0) return null;

  // Same pacing as landing NewsRotator (~4s per item, min 20s)
  const durationSec = Math.max(20, items.length * 4);
  const loopItems = [...items, ...items];

  return (
    <div
      className={cn(
        "group relative flex w-full items-stretch overflow-hidden bg-rose-600 text-white",
        !fullBleed && "rounded-sm",
        className,
      )}
      dir="rtl"
      aria-label="خبر فوری"
    >
      <div className="relative z-20 flex shrink-0 items-center gap-1.5 border-s border-white/15 bg-rose-700 px-2.5 py-2 shadow-[0_0_16px_rgba(0,0,0,0.18)]">
        <Zap size={12} className="fill-white text-white" />
        <span className="text-[10px] font-extrabold tracking-wide whitespace-nowrap">
          خبر فوری
        </span>
      </div>

      <div className="relative min-w-0 flex-1 overflow-hidden">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-y-0 start-0 z-10 w-6 bg-linear-to-l from-rose-600 to-transparent"
        />
        <div
          aria-hidden
          className="pointer-events-none absolute inset-y-0 end-0 z-10 w-8 bg-linear-to-r from-rose-600 to-transparent"
        />

        <div
          className="flex w-max items-center gap-5 py-2 pe-8 ps-3 motion-safe:animate-[news-marquee_20s_linear_infinite] motion-safe:group-hover:[animation-play-state:paused]"
          style={{ animationDuration: `${durationSec}s` } satisfies CSSProperties}
        >
          {loopItems.map((item, index) => (
            <Link
              key={`${item.id}-${index}`}
              href={item.href}
              className="group/item inline-flex shrink-0 items-center gap-2.5 text-[12px] font-semibold text-white/95 transition-colors hover:text-white"
            >
              <span className="whitespace-nowrap">{item.title}</span>
              <span
                aria-hidden
                className="size-1 shrink-0 rounded-full bg-white/55 transition group-hover/item:bg-white"
              />
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
};

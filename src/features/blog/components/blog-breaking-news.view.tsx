"use client";

import { ChevronLeft, Zap } from "lucide-react";
import { useEffect, useState } from "react";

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
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (items.length <= 1) return;
    const timer = window.setInterval(() => {
      setIndex((prev) => (prev + 1) % items.length);
    }, 4500);
    return () => window.clearInterval(timer);
  }, [items.length]);

  if (items.length === 0) return null;

  const active = items[index] ?? items[0]!;

  return (
    <Link
      href={active.href}
      className={cn(
        "flex w-full items-center gap-2.5 bg-rose-600 px-3 py-2 text-white transition hover:bg-rose-600/95 rounded-sm",
        
        className,
      )}
      dir="rtl"
    >
      <span className="inline-flex shrink-0 items-center gap-1 rounded-md bg-white/20 px-2 py-1 text-[10px] font-extrabold tracking-wide backdrop-blur-sm">
        <Zap size={12} className="fill-white text-white" />
        خبر فوری
      </span>
      <span aria-hidden className="h-4 w-px shrink-0 bg-white/30" />
      <span
        key={active.id}
        className="min-w-0 flex-1 truncate text-[12px] font-semibold"
      >
        {active.title}
      </span>
      <ChevronLeft size={15} className="shrink-0 opacity-80" />
    </Link>
  );
};

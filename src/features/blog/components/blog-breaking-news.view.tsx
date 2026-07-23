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

  const active = items[index] ?? items[0];

  return (
    <Link
      href={active.href}
      className={cn(
        "flex items-center gap-2 rounded-lg border border-rose-100 bg-rose-50/90 px-2.5 py-2 transition hover:bg-rose-50",
        className,
      )}
      dir="rtl"
    >
      <span className="inline-flex shrink-0 items-center gap-1 rounded-md bg-rose-500/10 px-1.5 py-1 text-[10px] font-bold text-rose-600">
        <Zap size={12} className="fill-rose-500 text-rose-500" />
        خبر فوری
      </span>
      <span aria-hidden className="h-3 w-px shrink-0 bg-rose-200" />
      <span className="min-w-0 flex-1 truncate text-[12px] font-medium text-gray-800">
        {active.title}
      </span>
      <ChevronLeft size={14} className="shrink-0 text-rose-400" />
    </Link>
  );
};

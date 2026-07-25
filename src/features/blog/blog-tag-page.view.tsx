"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { ChevronRight, Clock3, Loader2, Search } from "lucide-react";
import { Image } from "@/components/app-image";

import { MobileTabBarWithSuspense } from "@/components/mobile-tab-bar";
import { Z_INDEX } from "@/constants";
import { useBlogFeed } from "@/features/blog/api/use-blog-feed.api";
import { useBlogTags } from "@/features/blog/api/use-blog-tags.api";
import {
  blogPostDetailPath,
  estimateBlogReadingTimeMinutes,
} from "@/features/blog/api/blog.utils";
import type { BlogPostItem } from "@/features/blog/api/blog.types";
import { formatRelativeItemTime } from "@/lib/format-relative-time";
import { cn } from "@/lib/utils";

type BlogTagPageViewProps = {
  slug: string;
  onBack: () => void;
};

const toFaDigits = (value: number) =>
  new Intl.NumberFormat("fa-IR", { useGrouping: false }).format(value);

const FeaturedArticle = ({ post }: { post: BlogPostItem }) => {
  const minutes = estimateBlogReadingTimeMinutes(post.excerpt);
  const timeLabel = formatRelativeItemTime(post.displayTime);

  return (
    <Link
      href={blogPostDetailPath(post.id)}
      className="group relative block overflow-hidden bg-stone-900"
    >
      <div className="relative aspect-[4/3] w-full sm:aspect-[16/10]">
        {post.coverImageUrl ? (
          <Image
            src={post.coverImageUrl}
            alt={post.title}
            fill
            sizes="100vw"
            aboveFold
            className="object-cover transition-transform duration-700 group-hover:scale-105"
          />
        ) : (
          <div className="absolute inset-0 bg-gradient-to-br from-emerald-700 to-emerald-950" />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-black via-black/40 to-transparent" />
      </div>

      <div className="absolute inset-x-0 bottom-0 z-10 space-y-2 p-4 pb-5">
        <span className="inline-flex rounded-md bg-emerald-500 px-2 py-0.5 text-[10px] font-bold text-white">
          ویژه
        </span>
        <h2 className="text-[18px] font-extrabold leading-8 text-white drop-shadow">
          {post.title}
        </h2>
        {post.excerpt ? (
          <p className="line-clamp-2 text-[12px] leading-6 text-white/80">{post.excerpt}</p>
        ) : null}
        <p className="flex items-center gap-1.5 text-[11px] text-white/65">
          <Clock3 className="size-3.5" />
          {[timeLabel, `${toFaDigits(minutes)} دقیقه`].filter(Boolean).join(" · ")}
        </p>
      </div>
    </Link>
  );
};

const ArticleRow = ({ post, priority = false }: { post: BlogPostItem; priority?: boolean }) => {
  const minutes = estimateBlogReadingTimeMinutes(post.excerpt);
  const timeLabel = formatRelativeItemTime(post.displayTime);

  return (
    <Link
      href={blogPostDetailPath(post.id)}
      className="group flex gap-3 overflow-hidden rounded-2xl border border-gray-100 bg-white p-2 shadow-sm transition hover:border-emerald-100 hover:shadow-md active:scale-[0.99]"
    >
      <div className="relative h-[92px] w-[92px] shrink-0 overflow-hidden rounded-xl bg-gray-100">
        {post.coverImageUrl ? (
          <Image
            src={post.coverImageUrl}
            alt=""
            fill
            sizes="92px"
            aboveFold={priority}
            className="object-cover transition-transform duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-emerald-100 to-emerald-200 text-lg font-bold text-emerald-700">
            {post.title.charAt(0)}
          </div>
        )}
      </div>

      <div className="flex min-w-0 flex-1 flex-col justify-center gap-1.5 py-0.5 pe-1">
        <h3 className="line-clamp-2 text-[13px] font-bold leading-6 text-gray-900">
          {post.title}
        </h3>
        {post.excerpt ? (
          <p className="line-clamp-1 text-[11px] leading-5 text-gray-500">{post.excerpt}</p>
        ) : null}
        <p className="text-[10px] font-medium text-gray-400">
          {[timeLabel, `${toFaDigits(minutes)} دقیقه مطالعه`].filter(Boolean).join(" · ")}
        </p>
      </div>
    </Link>
  );
};

export const BlogTagPageView = ({ slug, onBack }: BlogTagPageViewProps) => {
  const loadMoreRef = useRef<HTMLDivElement | null>(null);
  const { data: tags = [], isLoading: tagsLoading } = useBlogTags();
  const tag = tags.find((item) => item.slug === slug) ?? null;

  const {
    items,
    isInitialLoading,
    isEmpty,
    isError,
    canLoadMore,
    fetchNextPage,
    isFetchingNextPage,
  } = useBlogFeed({ tag: slug });

  useEffect(() => {
    const node = loadMoreRef.current;
    if (!node || !canLoadMore) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) void fetchNextPage();
      },
      { rootMargin: "240px 0px" },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [canLoadMore, fetchNextPage]);

  const title = tag?.name ?? slug;
  const rest = items.slice(1);

  return (
    <div className="mx-auto min-h-screen max-w-md overflow-x-hidden bg-[#f4f5f7] pb-28" dir="rtl">
      <MobileTabBarWithSuspense reserveSpace={false} />

      <header
        className="sticky top-0 border-b border-gray-100 bg-white"
        style={{ zIndex: Z_INDEX.appHeader }}
      >
        <div className="flex h-11 items-center gap-1 px-1.5">
          <button
            type="button"
            onClick={onBack}
            className="flex size-9 shrink-0 items-center justify-center rounded-full text-gray-600 transition hover:bg-gray-100"
            aria-label="بازگشت"
          >
            <ChevronRight className="size-5" />
          </button>
          <h1 className="min-w-0 flex-1 truncate text-[14px] font-bold text-gray-900">
            {tagsLoading ? "…" : title}
          </h1>
          {tag?.postCount ? (
            <span className="me-2 shrink-0 rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-bold tabular-nums text-emerald-800">
              {toFaDigits(tag.postCount)}
            </span>
          ) : null}
        </div>
      </header>

      <section className={cn(isInitialLoading || isEmpty || isError ? "px-3 pt-2 pb-4" : "pb-4")}>
        {isError ? (
          <div className="rounded-2xl border border-red-100 bg-red-50 px-4 py-10 text-center text-sm text-red-700">
            خطا در بارگذاری مقالات
          </div>
        ) : isInitialLoading ? (
          <div className="space-y-2">
            <div className="aspect-[4/3] animate-pulse bg-gray-200" />
            <div className="space-y-2 px-3">
              <div className="h-[96px] animate-pulse rounded-2xl bg-gray-200" />
              <div className="h-[96px] animate-pulse rounded-2xl bg-gray-200" />
            </div>
          </div>
        ) : isEmpty ? (
          <div className="flex flex-col items-center justify-center px-4 py-16 text-center">
            <Search className="mb-4 text-gray-300" size={56} />
            <p className="text-sm text-gray-500">هنوز مطلبی در این موضوع نیست.</p>
            <button
              type="button"
              onClick={onBack}
              className="mt-4 rounded-full bg-emerald-600 px-4 py-2 text-xs font-semibold text-white"
            >
              بازگشت
            </button>
          </div>
        ) : (
          <>
            {items[0] ? <FeaturedArticle post={items[0]} /> : null}

            {rest.length > 0 ? (
              <div className="mt-2 space-y-2 px-3">
                {rest.map((post, index) => (
                  <ArticleRow key={post.id} post={post} priority={index < 2} />
                ))}
              </div>
            ) : null}

            {canLoadMore ? (
              <div ref={loadMoreRef} className="flex justify-center py-4 text-xs text-gray-400">
                {isFetchingNextPage ? <Loader2 className="size-4 animate-spin" /> : null}
              </div>
            ) : items.length > 1 ? (
              <p className="py-3 text-center text-[11px] text-gray-400">همه مطالب این موضوع</p>
            ) : null}
          </>
        )}
      </section>
    </div>
  );
};

"use client";

import { useCallback, useEffect, useRef } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ChevronRight, Clock3, Loader2, Search } from "lucide-react";
import { Image } from "@/components/app-image";

import { Z_INDEX } from "@/constants";
import { useBlogFeed } from "@/features/blog/api/use-blog-feed.api";
import { useBlogTags } from "@/features/blog/api/use-blog-tags.api";
import {
  blogPostDetailPath,
  formatBlogDateNumeric,
} from "@/features/blog/api/blog.utils";
import type { BlogPostItem } from "@/features/blog/api/blog.types";
import { BlogListCard } from "@/features/blog/components/blog-list-card.view";
import {
  blogFeedViewKey,
  requestBlogFeedScrollRestore,
  shouldRestoreBlogFeedScroll,
} from "@/features/blog/blog-scroll-session";
import { useBlogScrollRestore } from "@/features/blog/hooks/use-blog-scroll-restore";
import { navigateReplaceTo } from "@/lib/navigation-history";

type BlogTagPageViewProps = {
  slug: string;
};

const toFaDigits = (value: number) =>
  new Intl.NumberFormat("fa-IR", { useGrouping: false }).format(value);

const FeaturedArticle = ({ post }: { post: BlogPostItem }) => {
  const minutes = post.readingTimeMinutes;
  const timeLabel = formatBlogDateNumeric(post.displayTime);

  return (
    <Link
      href={blogPostDetailPath(post.id)}
      data-blog-feed-item={String(post.id)}
      className="group relative mt-4 block overflow-hidden rounded-xl px-2"
    >
      <div className="relative h-48 w-full overflow-hidden rounded-xl">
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
          <div className="absolute inset-0 bg-linear-to-br from-emerald-700 to-emerald-950" />
        )}
        <div className="absolute inset-0 bg-linear-to-t from-black/50 via-black/10 to-transparent" />
      </div>

      <span className="absolute left-4 top-2 z-20 rounded-full bg-newreezGreen px-2 py-1 text-[11px] font-semibold text-white">
        ویژه
      </span>

      <div className="absolute right-5 bottom-3 left-5 z-10">
        <h2 className="line-clamp-2 text-lg font-extrabold text-white drop-shadow">
          {post.title}
        </h2>
        <p className="mt-1 flex items-center gap-1.5 text-[11px] text-white/75">
          <Clock3 className="size-3.5" />
          {[timeLabel, `${toFaDigits(minutes)} دقیقه`].filter(Boolean).join(" · ")}
        </p>
      </div>
    </Link>
  );
};

export const BlogTagPageView = ({ slug }: BlogTagPageViewProps) => {
  const router = useRouter();
  const loadMoreRef = useRef<HTMLDivElement | null>(null);
  const { data: tags = [], isLoading: tagsLoading } = useBlogTags();
  const tag = tags.find((item) => item.slug === slug) ?? null;

  const viewKey = blogFeedViewKey(slug, null);

  const handleBack = useCallback(() => {
    requestBlogFeedScrollRestore("magazine");
    navigateReplaceTo(router, "/blog");
  }, [router]);

  const {
    items,
    isInitialLoading,
    isEmpty,
    isError,
    canLoadMore,
    fetchNextPage,
    isFetchingNextPage,
    hasNextPage,
  } = useBlogFeed({ tag: slug });

  useBlogScrollRestore({
    viewKey,
    ready: !isInitialLoading,
    hasNextPage: Boolean(hasNextPage),
    fetchNextPage,
    isFetchingNextPage,
  });

  useEffect(() => {
    if (shouldRestoreBlogFeedScroll(viewKey)) return;
    window.scrollTo(0, 0);
  }, [slug, viewKey]);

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
    <div className="mx-auto min-h-screen max-w-md overflow-x-hidden bg-white pb-6" dir="rtl">
      <header
        className="fixed inset-x-0 top-0 mx-auto w-full max-w-md border-b border-gray-100 bg-white"
        style={{ zIndex: Z_INDEX.appHeader }}
      >
        <div className="flex h-11 items-center gap-1 px-1.5">
          <button
            type="button"
            onClick={handleBack}
            className="flex size-9 shrink-0 items-center justify-center rounded-full text-gray-600 transition hover:bg-gray-100"
            aria-label="بازگشت"
          >
            <ChevronRight className="size-5" />
          </button>
          <h1 className="min-w-0 flex-1 truncate text-[14px] font-bold text-gray-900">
            {tagsLoading ? "…" : title}
          </h1>
        </div>
      </header>

      <section className="px-2 pb-4 pt-11">
        {isError ? (
          <div className="rounded-md border px-4 py-10 text-center text-sm text-gray-600">
            خطا در بارگذاری مقالات
          </div>
        ) : isInitialLoading ? (
          <div className="grid grid-cols-1 gap-3 pb-4">
            <div className="h-48 animate-pulse rounded-xl bg-gray-200" />
            {Array.from({ length: 4 }).map((_, index) => (
              <div key={index} className="h-28 animate-pulse rounded-md bg-gray-200" />
            ))}
          </div>
        ) : isEmpty ? (
          <div className="flex flex-col items-center justify-center px-4 py-16 text-center">
            <Search className="mb-4 text-gray-300" size={56} />
            <p className="text-sm text-gray-500">هنوز مطلبی در این موضوع نیست.</p>
            <button
              type="button"
              onClick={handleBack}
              className="mt-4 rounded-full bg-emerald-600 px-4 py-2 text-xs font-semibold text-white"
            >
              بازگشت
            </button>
          </div>
        ) : (
          <>
            {items[0] ? <FeaturedArticle post={items[0]} /> : null}

            {rest.length > 0 ? (
              <div className="mt-2 grid grid-cols-1 gap-3 pb-4">
                {rest.map((post, index) => (
                  <BlogListCard
                    key={post.id}
                    post={post}
                    priority={index < 2}
                    dateStyle="numeric"
                  />
                ))}
              </div>
            ) : null}

            {canLoadMore ? (
              <div ref={loadMoreRef} className="flex justify-center py-4 text-xs text-gray-400">
                {isFetchingNextPage ? <Loader2 className="size-4 animate-spin" /> : null}
              </div>
            ) : items.length > 1 ? (
              <p className="py-3 text-center text-[11px] text-gray-400">
                همه مطالب این موضوع
              </p>
            ) : null}
          </>
        )}
      </section>
    </div>
  );
};

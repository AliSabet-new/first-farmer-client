"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Loader2 } from "lucide-react";

import { MobileTabBarWithSuspense } from "@/components/mobile-tab-bar";
import { Z_INDEX } from "@/constants";
import { useBlogFeed } from "@/features/blog/api/use-blog-feed.api";
import { useBlogTags } from "@/features/blog/api/use-blog-tags.api";
import type { BlogTagApiItem } from "@/features/blog/api/blog.types";
import { BlogMagazineFeedCard } from "@/features/blog/components/blog-magazine-feed-card.view";
import { BlogMagazineHeader } from "@/features/blog/components/blog-magazine-header.view";
import { BlogSectionHeading } from "@/features/blog/components/blog-section-heading.view";
import {
  blogFeedViewKey,
  saveBlogFeedScroll,
  shouldRestoreBlogFeedScroll,
} from "@/features/blog/blog-scroll-session";
import { useBlogScrollRestore } from "@/features/blog/hooks/use-blog-scroll-restore";

type BlogTagPageViewProps = {
  slug: string;
  tags?: BlogTagApiItem[];
  onBack: () => void;
};

const toFaDigits = (value: number) =>
  new Intl.NumberFormat("fa-IR", { useGrouping: false }).format(value);

export const BlogTagPageView = ({
  slug,
  tags,
  onBack,
}: BlogTagPageViewProps) => {
  const loadMoreRef = useRef<HTMLDivElement | null>(null);
  const headerRef = useRef<HTMLElement | null>(null);
  const [headerHeight, setHeaderHeight] = useState(52);
  const { data: fetchedTags = [], isLoading: tagsLoading } = useBlogTags();
  const resolvedTags = tags && tags.length > 0 ? tags : fetchedTags;
  const tag = resolvedTags.find((item) => item.slug === slug) ?? null;
  const title = tag?.name ?? slug;
  const viewKey = blogFeedViewKey(slug, null);

  const handleBack = useCallback(() => {
    saveBlogFeedScroll(viewKey);
    onBack();
  }, [onBack, viewKey]);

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
    const element = headerRef.current;
    if (!element) return;
    const measure = () => setHeaderHeight(element.offsetHeight);
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    return () => observer.disconnect();
  }, [title, tagsLoading]);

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

  return (
    <div className="mx-auto min-h-screen max-w-md overflow-x-clip bg-muted pb-28" dir="rtl">
      <header
        ref={headerRef}
        className="fixed inset-x-0 top-0 mx-auto w-full max-w-md border-b border-border bg-background"
        style={{ zIndex: Z_INDEX.appHeader }}
      >
        <BlogMagazineHeader
          title={tagsLoading && !tag ? "…" : title}
          onBack={handleBack}
        />
      </header>

      <div style={{ paddingTop: headerHeight }}>
        <section className="px-4 pb-4 pt-4">
          {isError ? (
            <p className="px-4 py-10 text-center text-sm text-muted-foreground">
              خطا در بارگذاری مقالات
            </p>
          ) : isInitialLoading ? (
            <div className="flex flex-col gap-3">
              {Array.from({ length: 5 }).map((_, index) => (
                <div key={index} className="h-[104px] animate-pulse rounded-[16px] bg-card" />
              ))}
            </div>
          ) : isEmpty ? (
            <div className="flex flex-col items-center justify-center px-4 py-16 text-center">
              <p className="text-sm text-muted-foreground">هنوز مطلبی در این موضوع نیست.</p>
              <button
                type="button"
                onClick={handleBack}
                className="mt-4 rounded-full bg-primary px-4 py-2 text-xs font-semibold text-primary-foreground"
              >
                بازگشت
              </button>
            </div>
          ) : (
            <>
              <div className="flex flex-col gap-3 pb-4">
                <BlogSectionHeading title={title} meta={`${toFaDigits(items.length)} مطلب`} />
                {items.map((post, index) => (
                  <BlogMagazineFeedCard
                    key={post.id}
                    post={post}
                    priority={index < 2}
                    showEngagement
                  />
                ))}
              </div>

              {canLoadMore ? (
                <div ref={loadMoreRef} className="flex justify-center py-4 text-muted-foreground">
                  {isFetchingNextPage ? <Loader2 className="size-4 animate-spin" /> : null}
                </div>
              ) : items.length > 1 ? (
                <p className="py-3 text-center text-[11px] text-muted-foreground">
                  همه مطالب این موضوع
                </p>
              ) : null}
            </>
          )}
        </section>
      </div>

      <MobileTabBarWithSuspense reserveSpace={false} />
    </div>
  );
};

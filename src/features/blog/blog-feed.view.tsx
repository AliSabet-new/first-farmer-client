"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { parseAsString, useQueryState } from "nuqs";
import { Search } from "lucide-react";

import { MobileTabBarWithSuspense } from "@/components/mobile-tab-bar";
import { Z_INDEX } from "@/constants";
import { useArticleHeadlines } from "@/features/articles/api/use-article-headlines.api";
import { useBlogTags } from "@/features/blog/api/use-blog-tags.api";
import { useBlogFeed } from "@/features/blog/api/use-blog-feed.api";
import { useBlogRecommended } from "@/features/blog/api/use-blog-recommended.api";
import { useBlogSpotlight } from "@/features/blog/api/use-blog-spotlight.api";
import {
  blogPostDetailPath,
  estimateBlogReadingTimeMinutes,
} from "@/features/blog/api/blog.utils";
import { isBlogVideoPost } from "@/features/blog/components/blog-category-badge.utils";
import { BlogActiveFilters } from "@/features/blog/components/blog-active-filters.view";
import { BlogBreakingNews } from "@/features/blog/components/blog-breaking-news.view";
import { BlogFeaturedCluster } from "@/features/blog/components/blog-featured-cluster.view";
import { BlogFeedShimmer } from "@/features/blog/components/blog-feed-shimmer.view";
import { BlogGridCard } from "@/features/blog/components/blog-grid-card.view";
import { BlogSearchHeader } from "@/features/blog/components/blog-search-header.view";
import { BlogTagChips } from "@/features/blog/components/blog-tag-chips.view";
import { BlogVideoHighlight } from "@/features/blog/components/blog-video-highlight.view";
import { useVideosFeed } from "@/features/video/api/use-videos-feed.api";
import {
  formatRelativeVideoDate,
  getVideoThumbnail,
} from "@/features/video/utils/video-date.utils";
import { formatVideoDuration } from "@/features/video/utils/video-format.utils";

/** Magazine layout: 1 row of 3 cards, then full-width video, then more rows. */
const VIDEO_INSERT_AFTER = 3;

const toFaDigits = (value: number) =>
  new Intl.NumberFormat("fa-IR", { useGrouping: false }).format(value);

export const BlogFeedView = () => {
  const [searchParam, setSearchParam] = useQueryState(
    "q",
    parseAsString.withDefault(""),
  );
  const [tagParam, setTagParam] = useQueryState("tag", parseAsString);
  const [searchInput, setSearchInput] = useState(searchParam);
  const [prevSearchParam, setPrevSearchParam] = useState(searchParam);
  if (searchParam !== prevSearchParam) {
    setPrevSearchParam(searchParam);
    setSearchInput(searchParam);
  }
  const loadMoreRef = useRef<HTMLDivElement | null>(null);
  const headerRef = useRef<HTMLDivElement | null>(null);
  const [headerHeight, setHeaderHeight] = useState(0);

  const { data: tags = [], isLoading: tagsLoading } = useBlogTags();
  const { spotlight, isLoading: spotlightLoading } = useBlogSpotlight();
  const { data: headlines = [], isLoading: headlinesLoading } =
    useArticleHeadlines(6);

  const selectedTagSlug = useMemo(() => {
    if (tagParam && tags.some((tag) => tag.slug === tagParam)) {
      return tagParam;
    }
    return null;
  }, [tagParam, tags]);

  const selectedTagName =
    tags.find((tag) => tag.slug === selectedTagSlug)?.name ?? null;
  const isFiltered = Boolean(searchParam || selectedTagSlug);

  const feedFilters = useMemo(
    () => ({
      search: searchParam || undefined,
      tag: selectedTagSlug,
      excludeId: !isFiltered ? spotlight?.id : null,
    }),
    [searchParam, selectedTagSlug, spotlight?.id, isFiltered],
  );

  const {
    items,
    isInitialLoading,
    isEmpty,
    isError,
    canLoadMore,
    fetchNextPage,
    isFetchingNextPage,
  } = useBlogFeed(feedFilters);

  const { items: recommended, isLoading: recommendedLoading } =
    useBlogRecommended(spotlight?.id, 6);

  const { items: feedVideos } = useVideosFeed();

  const showMagazineChrome = !isFiltered;
  const showFeaturedSection =
    showMagazineChrome &&
    (spotlightLoading || recommendedLoading || Boolean(spotlight));

  const sidePosts = useMemo(() => {
    const excludeIds = new Set<number>();
    if (spotlight?.id) excludeIds.add(spotlight.id);

    const fromRecommended = recommended.filter(
      (post) => !excludeIds.has(post.id),
    );
    const picked = [...fromRecommended];

    if (picked.length < 2) {
      for (const post of items) {
        if (excludeIds.has(post.id)) continue;
        if (picked.some((item) => item.id === post.id)) continue;
        picked.push(post);
        if (picked.length >= 2) break;
      }
    }

    return picked.slice(0, 2);
  }, [recommended, spotlight, items]);

  const featuredIds = useMemo(() => {
    const ids = new Set<number>();
    if (spotlight?.id) ids.add(spotlight.id);
    for (const post of sidePosts) ids.add(post.id);
    return ids;
  }, [spotlight, sidePosts]);

  // Prefer a real /videos item so the card opens the player; fall back to a
  // video-tagged blog post so the magazine strip still appears when the feed is empty.
  const videoHighlight = useMemo(() => {
    if (!showMagazineChrome) return null;

    const feedVideo =
      feedVideos.find((video) => video.status === "ready") ??
      feedVideos[0] ??
      null;

    if (feedVideo) {
      const duration = formatVideoDuration(feedVideo.durationSec);
      const when = formatRelativeVideoDate(
        feedVideo.publishedAt ?? feedVideo.createdAt,
      );
      return {
        key: feedVideo.publicId,
        href: `/videos?v=${encodeURIComponent(feedVideo.publicId)}`,
        title: feedVideo.title?.trim() || "ویدیو",
        imageUrl: getVideoThumbnail(feedVideo),
        metaLabel: duration ? `${duration} · ${when}` : when,
        excludeBlogPostId: null as number | null,
      };
    }

    const candidates = [
      ...recommended.filter((post) => !featuredIds.has(post.id)),
      ...items.filter((post) => !featuredIds.has(post.id)),
    ];
    const blogVideo = candidates.find(isBlogVideoPost) ?? null;
    if (!blogVideo) return null;

    const minutes = estimateBlogReadingTimeMinutes(blogVideo.excerpt);
    return {
      key: `blog-${blogVideo.id}`,
      href: blogPostDetailPath(blogVideo.id),
      title: blogVideo.title,
      imageUrl: blogVideo.coverImageUrl,
      metaLabel: `${toFaDigits(minutes)} دقیقه`,
      excludeBlogPostId: blogVideo.id,
    };
  }, [showMagazineChrome, feedVideos, recommended, items, featuredIds]);

  const gridItems = useMemo(() => {
    return items.filter((post) => {
      if (featuredIds.has(post.id)) return false;
      if (videoHighlight?.excludeBlogPostId === post.id) return false;
      return true;
    });
  }, [items, featuredIds, videoHighlight]);

  const firstGridChunk = gridItems.slice(0, VIDEO_INSERT_AFTER);
  const restGridChunk = gridItems.slice(VIDEO_INSERT_AFTER);

  useEffect(() => {
    const element = headerRef.current;
    if (!element) return;

    const measure = () => setHeaderHeight(element.offsetHeight);
    measure();

    const observer = new ResizeObserver(measure);
    observer.observe(element);
    return () => observer.disconnect();
  }, [searchParam, selectedTagName, tagsLoading, tags.length]);

  useEffect(() => {
    const node = loadMoreRef.current;
    if (!node || !canLoadMore) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          void fetchNextPage();
        }
      },
      { rootMargin: "240px 0px" },
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [canLoadMore, fetchNextPage]);

  const handleSearchSubmit = useCallback(() => {
    void setSearchParam(searchInput.trim() || null);
  }, [searchInput, setSearchParam]);

  const handleSearchClear = useCallback(() => {
    setSearchInput("");
    void setSearchParam(null);
  }, [setSearchParam]);

  const handleTagSelect = useCallback(
    (tagSlug: string | null) => {
      void setTagParam(tagSlug);
    },
    [setTagParam],
  );

  const handleClearTag = useCallback(() => {
    void setTagParam(null);
  }, [setTagParam]);

  if (isInitialLoading && tagsLoading && spotlightLoading) {
    return (
      <>
        <BlogFeedShimmer />
        <MobileTabBarWithSuspense />
      </>
    );
  }

  return (
    <div className="mx-auto min-h-screen max-w-md overflow-x-hidden bg-gray-50 pb-24">
      <MobileTabBarWithSuspense />

      <div
        ref={headerRef}
        className="fixed inset-x-0 top-0 mx-auto w-full max-w-md border-b border-gray-100 bg-white"
        style={{ zIndex: Z_INDEX.appHeader }}
      >
        <BlogSearchHeader
          value={searchInput}
          onChange={setSearchInput}
          onSubmit={handleSearchSubmit}
          onClear={handleSearchClear}
        />

        <BlogTagChips
          tags={tags}
          selectedTagSlug={selectedTagSlug}
          onSelect={handleTagSelect}
          loading={tagsLoading}
          extras={
            searchParam || selectedTagName ? (
              <BlogActiveFilters
                search={searchParam || undefined}
                tagName={selectedTagName}
                onClearSearch={handleSearchClear}
                onClearTag={handleClearTag}
              />
            ) : null
          }
        />
      </div>

      <div className="pt-8">
        {showMagazineChrome ? (
          headlinesLoading && headlines.length === 0 && items.length === 0 ? (
            <div className="mx-3 mt-1.5 h-10 animate-pulse rounded-lg bg-rose-50" />
          ) : (
            <BlogBreakingNews
              headlines={headlines}
              fallbackPosts={items}
              className="mx-3 mt-1.5"
            />
          )
        ) : null}

        {showFeaturedSection ? (
          spotlightLoading || recommendedLoading ? (
            <div className="mt-3 grid grid-cols-3 gap-2.5 px-3">
              <div className="col-span-2 h-[260px] animate-pulse rounded-2xl bg-gray-200" />
              <div className="col-span-1 grid grid-rows-2 gap-2.5">
                <div className="animate-pulse rounded-2xl bg-gray-200" />
                <div className="animate-pulse rounded-2xl bg-gray-200" />
              </div>
            </div>
          ) : spotlight ? (
            <BlogFeaturedCluster featured={spotlight} sidePosts={sidePosts} />
          ) : null
        ) : null}

        <section className="mt-2.5 px-3 pb-4">
          {searchParam ? (
            <p className="px-1 pb-2 text-xs text-gray-600">
              نتایج برای «
              <span className="font-semibold text-gray-900">{searchParam}</span>
              »
            </p>
          ) : null}

          {isError ? (
            <div className="rounded-xl border border-red-100 bg-red-50 px-4 py-10 text-center text-sm text-red-700">
              خطا در بارگذاری مقالات
            </div>
          ) : isEmpty && !spotlight ? (
            <div className="flex flex-col items-center justify-center px-4 py-16 text-center">
              <Search className="mb-4 text-gray-300" size={56} />
              <p className="text-sm text-gray-500">
                {isFiltered
                  ? "موردی با فیلترهای انتخابی یافت نشد."
                  : "فعلاً مقاله‌ای منتشر نشده است."}
              </p>
            </div>
          ) : (
            <>
              {firstGridChunk.length > 0 ? (
                <div className="grid grid-cols-3 gap-1.5">
                  {firstGridChunk.map((post, index) => (
                    <BlogGridCard
                      key={post.id}
                      post={post}
                      priority={index < 3}
                    />
                  ))}
                </div>
              ) : null}

              {showMagazineChrome && videoHighlight ? (
                <BlogVideoHighlight
                  href={videoHighlight.href}
                  title={videoHighlight.title}
                  imageUrl={videoHighlight.imageUrl}
                  metaLabel={videoHighlight.metaLabel}
                />
              ) : null}

              {restGridChunk.length > 0 ? (
                <div className="mt-1.5 grid grid-cols-3 gap-1.5">
                  {restGridChunk.map((post) => (
                    <BlogGridCard key={post.id} post={post} />
                  ))}
                </div>
              ) : null}
            </>
          )}

          {canLoadMore ? (
            <div
              ref={loadMoreRef}
              className="py-4 text-center text-xs text-gray-400"
            >
              {isFetchingNextPage ? "در حال بارگذاری..." : ""}
            </div>
          ) : gridItems.length > 0 ? (
            <p className="py-4 text-center text-xs text-gray-400">
              همه مقالات نمایش داده شد
            </p>
          ) : null}
        </section>
      </div>
    </div>
  );
};

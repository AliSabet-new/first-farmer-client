"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { parseAsString, useQueryState } from "nuqs";
import { Loader2, Search } from "lucide-react";

import { MobileTabBarWithSuspense } from "@/components/mobile-tab-bar";
import { Z_INDEX } from "@/constants";
import { useBlogFeed } from "@/features/blog/api/use-blog-feed.api";
import { useBlogTags } from "@/features/blog/api/use-blog-tags.api";
import { BlogFeedShimmer } from "@/features/blog/components/blog-feed-shimmer.view";
import { BlogListCard } from "@/features/blog/components/blog-list-card.view";
import { BlogMagazineFeed } from "@/features/blog/components/blog-magazine-feed.view";
import { BlogSearchHeader } from "@/features/blog/components/blog-search-header.view";
import { BlogTagPageView } from "@/features/blog/blog-tag-page.view";
import { blogFeedViewKey } from "@/features/blog/blog-scroll-session";
import { useBlogScrollRestore } from "@/features/blog/hooks/use-blog-scroll-restore";

export const BlogFeedView = () => {
  const searchParams = useSearchParams();
  const [searchParam, setSearchParam] = useQueryState(
    "q",
    parseAsString.withDefault(""),
  );
  const [tagParam, setTagParam] = useQueryState(
    "tag",
    parseAsString.withOptions({ history: "push", shallow: true }),
  );
  const [searchInput, setSearchInput] = useState(searchParam);
  const [searchFocused, setSearchFocused] = useState(false);
  const [prevSearchParam, setPrevSearchParam] = useState(searchParam);
  if (searchParam !== prevSearchParam) {
    setPrevSearchParam(searchParam);
    setSearchInput(searchParam);
  }

  const headerRef = useRef<HTMLDivElement | null>(null);
  const loadMoreRef = useRef<HTMLDivElement | null>(null);
  const [headerHeight, setHeaderHeight] = useState(56);
  const [magazineLoading, setMagazineLoading] = useState(true);

  const { data: tags = [], isLoading: tagsLoading } = useBlogTags();
  // URL is source of truth — nuqs can lag behind Next.js Link navigations on /blog.
  const selectedTagSlug = searchParams.get("tag")?.trim() || tagParam?.trim() || null;

  const activeSearch = searchParam.trim();
  const isSearchMode = searchFocused || Boolean(activeSearch);

  const displayTags = tags
    .filter((tag) => (tag.postCount ?? 0) > 0 || Boolean(tag.coverImageUrl))
    .slice()
    .sort((a, b) => {
      const sortDiff = (b.sortOrder ?? 0) - (a.sortOrder ?? 0);
      if (sortDiff !== 0) return sortDiff;
      const boldDiff = Number(Boolean(b.isBold)) - Number(Boolean(a.isBold));
      if (boldDiff !== 0) return boldDiff;
      return (b.postCount ?? 0) - (a.postCount ?? 0);
    });

  const {
    items: searchResults,
    isInitialLoading: isSearchLoading,
    isEmpty: isSearchEmpty,
    isError: isSearchError,
    canLoadMore: canLoadMoreSearch,
    fetchNextPage: fetchNextSearchPage,
    isFetchingNextPage: isFetchingNextSearchPage,
    hasNextPage: hasNextSearchPage,
  } = useBlogFeed(
    { search: activeSearch || undefined },
    { enabled: Boolean(activeSearch) },
  );

  const feedViewKey = blogFeedViewKey(selectedTagSlug, activeSearch);
  const magazineReady =
    !tagsLoading &&
    (Boolean(activeSearch) ||
      displayTags.length === 0 ||
      !magazineLoading);
  const searchReady = Boolean(activeSearch) && !isSearchLoading;

  useBlogScrollRestore({
    viewKey: feedViewKey,
    enabled: !selectedTagSlug,
    ready: activeSearch ? searchReady : magazineReady,
    hasNextPage: Boolean(activeSearch && hasNextSearchPage),
    fetchNextPage: fetchNextSearchPage,
    isFetchingNextPage: isFetchingNextSearchPage,
  });

  useEffect(() => {
    const element = headerRef.current;
    if (!element) return;
    const measure = () => setHeaderHeight(element.offsetHeight);
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    return () => observer.disconnect();
  }, [searchParam, selectedTagSlug, isSearchMode]);

  useEffect(() => {
    const node = loadMoreRef.current;
    if (!node || !canLoadMoreSearch || !activeSearch) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          void fetchNextSearchPage();
        }
      },
      { rootMargin: "240px 0px" },
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [activeSearch, canLoadMoreSearch, fetchNextSearchPage]);

  const handleSearchSubmit = useCallback(() => {
    const trimmed = searchInput.trim();
    void setSearchParam(trimmed || null);
    if (!trimmed) {
      setSearchFocused(false);
    }
  }, [searchInput, setSearchParam]);

  const handleSearchClear = useCallback(() => {
    setSearchInput("");
    void setSearchParam(null);
    setSearchFocused(false);
  }, [setSearchParam]);

  const handleSearchFocus = useCallback(() => {
    setSearchFocused(true);
  }, []);

  const handleSearchBlur = useCallback(() => {
    window.setTimeout(() => {
      if (!searchInput.trim() && !searchParam.trim()) {
        setSearchFocused(false);
      }
    }, 120);
  }, [searchInput, searchParam]);

  const handleSelectTag = useCallback(
    (slug: string) => {
      void setTagParam(slug);
    },
    [setTagParam],
  );

  if (tagsLoading && !selectedTagSlug && !activeSearch) {
    return <BlogFeedShimmer />;
  }

  if (selectedTagSlug) {
    return <BlogTagPageView key={selectedTagSlug} slug={selectedTagSlug} />;
  }

  return (
    <div className="mx-auto min-h-screen max-w-md overflow-x-hidden bg-[#fafaf4] pb-28" dir="rtl">
      <div
        ref={headerRef}
        className="fixed inset-x-0 top-0 mx-auto w-full max-w-md bg-white"
        style={{ zIndex: Z_INDEX.appHeader }}
      >
        <div className="border-b border-gray-100 bg-white">
          <BlogSearchHeader
            value={searchInput}
            onChange={setSearchInput}
            onSubmit={handleSearchSubmit}
            onClear={handleSearchClear}
            onFocus={handleSearchFocus}
            onBlur={handleSearchBlur}
          />
        </div>
      </div>

      <div style={{ paddingTop: headerHeight }}>
        {isSearchMode && !activeSearch ? (
          <div className="flex flex-col items-center justify-center px-4 py-20 text-center">
            <Search className="mb-4 text-gray-300" size={56} />
            <p className="text-sm font-medium text-gray-800">جستجو در مجله</p>
            <p className="mt-2 max-w-xs text-xs leading-6 text-gray-500">
              عنوان مقاله را وارد کنید و دکمه جستجو را بزنید.
            </p>
          </div>
        ) : activeSearch ? (
          <div className="px-2 py-3">
            <p className="mb-3 px-1 text-xs text-gray-600">
              نتایج برای «
              <span className="font-semibold text-gray-900">{activeSearch}</span>»
            </p>

            {isSearchLoading ? (
              <div className="space-y-3">
                {Array.from({ length: 5 }).map((_, index) => (
                  <div
                    key={index}
                    className="h-28 animate-pulse rounded-lg border border-gray-100 bg-gray-200"
                  />
                ))}
              </div>
            ) : isSearchError ? (
              <div className="rounded-md border px-4 py-10 text-center text-sm text-gray-600">
                خطا در بارگذاری نتایج جستجو
              </div>
            ) : isSearchEmpty ? (
              <div className="flex flex-col items-center justify-center px-4 py-16 text-center">
                <Search className="mb-4 text-gray-300" size={56} />
                <p className="text-sm text-gray-500">
                  مقاله‌ای با این عنوان پیدا نشد.
                </p>
              </div>
            ) : (
              <>
                <div className="grid grid-cols-1 gap-3">
                  {searchResults.map((post, index) => (
                    <BlogListCard key={post.id} post={post} priority={index < 2} />
                  ))}
                </div>

                {canLoadMoreSearch ? (
                  <div
                    ref={loadMoreRef}
                    className="flex justify-center py-4 text-xs text-gray-400"
                  >
                    {isFetchingNextSearchPage ? (
                      <Loader2 className="size-4 animate-spin" />
                    ) : null}
                  </div>
                ) : searchResults.length > 0 ? (
                  <p className="py-3 text-center text-[11px] text-gray-400">
                    همه نتایج نمایش داده شد
                  </p>
                ) : null}
              </>
            )}
          </div>
        ) : displayTags.length === 0 ? (
          <div className="flex flex-col items-center justify-center px-4 py-20 text-center mt-10">
            <Search className="mb-4 text-gray-300" size={56} />
            <p className="text-sm text-gray-500">فعلاً موضوعی ثبت نشده است.</p>
          </div>
        ) : (
          <BlogMagazineFeed
            tags={displayTags}
            onSelectTag={handleSelectTag}
            onLoadingChange={setMagazineLoading}
          />
        )}
      </div>

      <MobileTabBarWithSuspense reserveSpace={false} />
    </div>
  );
};

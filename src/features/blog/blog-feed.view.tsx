"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { parseAsString, useQueryState } from "nuqs";
import { Loader2 } from "lucide-react";

import { MobileTabBarWithSuspense } from "@/components/mobile-tab-bar";
import { Z_INDEX } from "@/constants";
import { useBlogFeed } from "@/features/blog/api/use-blog-feed.api";
import { useBlogTags } from "@/features/blog/api/use-blog-tags.api";
import { BlogFeedShimmer } from "@/features/blog/components/blog-feed-shimmer.view";
import { BlogMagazineChips } from "@/features/blog/components/blog-magazine-chips.view";
import { BlogMagazineFeed } from "@/features/blog/components/blog-magazine-feed.view";
import { BlogMagazineFeedCard } from "@/features/blog/components/blog-magazine-feed-card.view";
import { BlogMagazineHeader } from "@/features/blog/components/blog-magazine-header.view";
import { BlogSearchHeader } from "@/features/blog/components/blog-search-header.view";
import { BlogPodcastPageView } from "@/features/blog/blog-podcast-page.view";
import { BlogTagPageView } from "@/features/blog/blog-tag-page.view";
import { isPodcastTag } from "@/features/blog/blog-tag.helpers";
import { BlogTagStories } from "@/features/blog/components/blog-tag-stories.view";
import {
  blogFeedViewKey,
  markBlogFeedScrollRestore,
  requestBlogFeedScrollRestore,
} from "@/features/blog/blog-scroll-session";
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
  const [searchOpen, setSearchOpen] = useState(Boolean(searchParam.trim()));
  const [selectedChip, setSelectedChip] = useState<string | null>(null);
  const [prevSearchParam, setPrevSearchParam] = useState(searchParam);
  if (searchParam !== prevSearchParam) {
    setPrevSearchParam(searchParam);
    setSearchInput(searchParam);
    if (searchParam.trim()) setSearchOpen(true);
  }

  const headerRef = useRef<HTMLDivElement | null>(null);
  const loadMoreRef = useRef<HTMLDivElement | null>(null);
  const [headerHeight, setHeaderHeight] = useState(52);

  const { data: tags = [], isLoading: tagsLoading } = useBlogTags();
  // URL is source of truth — nuqs can lag behind Next.js Link navigations on /blog.
  const selectedTagSlug = searchParams.get("tag")?.trim() || tagParam?.trim() || null;

  const activeSearch = searchParam.trim();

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
  const searchReady = Boolean(activeSearch) && !isSearchLoading;

  useBlogScrollRestore({
    viewKey: feedViewKey,
    enabled: !selectedTagSlug,
    ready: activeSearch ? searchReady : !tagsLoading,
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
  }, [searchParam, selectedTagSlug, activeSearch, searchOpen]);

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
    const currentQuery =
      new URLSearchParams(window.location.search).get("q")?.trim() ?? "";
    if (trimmed && !currentQuery) {
      markBlogFeedScrollRestore("magazine");
    }
    void setSearchParam(trimmed || null);
  }, [searchInput, setSearchParam]);

  const handleSearchClear = useCallback(() => {
    setSearchInput("");
    requestBlogFeedScrollRestore("magazine");
    void setSearchParam(null);
  }, [setSearchParam]);

  const handleToggleSearch = useCallback(() => {
    setSearchOpen((open) => {
      if (open) {
        setSearchInput("");
        const currentQuery =
          new URLSearchParams(window.location.search).get("q")?.trim() ?? "";
        if (currentQuery) requestBlogFeedScrollRestore("magazine");
        void setSearchParam(null);
        return false;
      }
      return true;
    });
  }, [setSearchParam]);

  const handleSelectTag = useCallback(
    (slug: string) => {
      const params = new URLSearchParams(window.location.search);
      markBlogFeedScrollRestore(blogFeedViewKey(params.get("tag"), params.get("q")));
      void setTagParam(slug);
    },
    [setTagParam],
  );

  const handleCloseTag = useCallback(() => {
    requestBlogFeedScrollRestore("magazine");
    void setTagParam(null);
  }, [setTagParam]);

  if (tagsLoading && !selectedTagSlug && !activeSearch) {
    return <BlogFeedShimmer />;
  }

  if (selectedTagSlug) {
    const selectedTag =
      displayTags.find((tag) => tag.slug === selectedTagSlug) ??
      tags.find((tag) => tag.slug === selectedTagSlug) ??
      null;
    const podcastSelected =
      selectedTagSlug.toLowerCase().includes("podcast") ||
      (selectedTag ? isPodcastTag(selectedTag) : false);

    if (podcastSelected) {
      return (
        <BlogPodcastPageView
          key={selectedTagSlug}
          slug={selectedTagSlug}
          onBack={handleCloseTag}
        />
      );
    }

    return (
      <BlogTagPageView
        key={selectedTagSlug}
        slug={selectedTagSlug}
        tags={displayTags}
        onBack={handleCloseTag}
      />
    );
  }

  return (
    <div className="mx-auto min-h-screen max-w-md bg-muted pb-28" dir="rtl">
      <div
        ref={headerRef}
        className="fixed inset-x-0 top-0 mx-auto w-full max-w-md"
        style={{ zIndex: Z_INDEX.appHeader }}
      >
        <div className="border-b border-border bg-background">
          <BlogMagazineHeader
            searchOpen={searchOpen}
            onToggleSearch={handleToggleSearch}
          />
          {searchOpen ? (
            <BlogSearchHeader
              value={searchInput}
              onChange={setSearchInput}
              onSubmit={handleSearchSubmit}
              onClear={handleSearchClear}
              autoFocus
            />
          ) : null}
        </div>
      </div>

      <div style={{ paddingTop: headerHeight }}>
        {activeSearch ? (
          <div className="px-4 py-4">
            <p className="mb-3 text-[13px] text-muted-foreground">
              نتایج برای «
              <span className="font-semibold text-foreground">{activeSearch}</span>»
            </p>

            {isSearchLoading ? (
              <div className="space-y-3">
                {Array.from({ length: 5 }).map((_, index) => (
                  <div
                    key={index}
                    className="h-[104px] animate-pulse rounded-[16px] bg-card"
                  />
                ))}
              </div>
            ) : isSearchError ? (
              <p className="px-4 py-10 text-center text-sm text-muted-foreground">
                خطا در بارگذاری نتایج جستجو
              </p>
            ) : isSearchEmpty ? (
              <p className="px-4 py-16 text-center text-sm text-muted-foreground">
                مقاله‌ای با این عنوان پیدا نشد.
              </p>
            ) : (
              <>
                <div className="flex flex-col gap-3">
                  {searchResults.map((post, index) => (
                    <BlogMagazineFeedCard
                      key={post.id}
                      post={post}
                      priority={index < 2}
                    />
                  ))}
                </div>

                {canLoadMoreSearch ? (
                  <div
                    ref={loadMoreRef}
                    className="flex justify-center py-4 text-muted-foreground"
                  >
                    {isFetchingNextSearchPage ? (
                      <Loader2 className="size-4 animate-spin" />
                    ) : null}
                  </div>
                ) : searchResults.length > 0 ? (
                  <p className="py-3 text-center text-[11px] text-muted-foreground">
                    همه نتایج نمایش داده شد
                  </p>
                ) : null}
              </>
            )}
          </div>
        ) : displayTags.length === 0 ? (
          <div className="mt-10 flex flex-col items-center justify-center px-4 py-20 text-center">
            <p className="text-sm text-muted-foreground">فعلاً موضوعی ثبت نشده است.</p>
          </div>
        ) : (
          <>
            <BlogTagStories tags={displayTags} onSelectTag={handleSelectTag} />
            <BlogMagazineChips
              tags={displayTags}
              selectedChip={selectedChip}
              onSelect={setSelectedChip}
              stickyTop={headerHeight}
            />
            <BlogMagazineFeed
              tags={displayTags}
              selectedChip={selectedChip}
              onSelectTag={handleSelectTag}
            />
          </>
        )}
      </div>

      <MobileTabBarWithSuspense reserveSpace={false} />
    </div>
  );
};

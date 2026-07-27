"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { parseAsString, useQueryState } from "nuqs";
import { Search } from "lucide-react";

import { MobileTabBarWithSuspense } from "@/components/mobile-tab-bar";
import { Z_INDEX } from "@/constants";
import { useArticleHeadlines } from "@/features/articles/api/use-article-headlines.api";
import { useBlogFeed } from "@/features/blog/api/use-blog-feed.api";
import { useBlogTags } from "@/features/blog/api/use-blog-tags.api";
import { BlogBreakingNews } from "@/features/blog/components/blog-breaking-news.view";
import { BlogExploreMosaic } from "@/features/blog/components/blog-explore-mosaic.view";
import { BlogFeedShimmer } from "@/features/blog/components/blog-feed-shimmer.view";
import { BlogSearchHeader } from "@/features/blog/components/blog-search-header.view";
import { BlogTagPageView } from "@/features/blog/blog-tag-page.view";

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

  const headerRef = useRef<HTMLDivElement | null>(null);
  const [headerHeight, setHeaderHeight] = useState(56);

  const { data: tags = [], isLoading: tagsLoading } = useBlogTags();
  const { data: headlines = [], isLoading: headlinesLoading } = useArticleHeadlines(8);
  const { items: previewPosts } = useBlogFeed({}, { enabled: !tagParam });
  const selectedTagSlug = tagParam?.trim() || null;

  useEffect(() => {
    const element = headerRef.current;
    if (!element) return;
    const measure = () => setHeaderHeight(element.offsetHeight);
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    return () => observer.disconnect();
  }, [searchParam, selectedTagSlug, headlinesLoading, headlines.length]);

  const handleSearchSubmit = useCallback(() => {
    void setSearchParam(searchInput.trim() || null);
  }, [searchInput, setSearchParam]);

  const handleSearchClear = useCallback(() => {
    setSearchInput("");
    void setSearchParam(null);
  }, [setSearchParam]);

  const handleClearTag = useCallback(() => {
    void setTagParam(null);
  }, [setTagParam]);

  const exploreTags = (
    searchParam
      ? tags.filter(
          (tag) =>
            tag.name.includes(searchParam) ||
            tag.slug.includes(searchParam.toLowerCase()),
        )
      : tags.filter(
          (tag) => (tag.postCount ?? 0) > 0 || Boolean(tag.coverImageUrl),
        )
  )
    .slice()
    .sort((a, b) => {
      const sortDiff = (b.sortOrder ?? 0) - (a.sortOrder ?? 0);
      if (sortDiff !== 0) return sortDiff;
      const boldDiff = Number(Boolean(b.isBold)) - Number(Boolean(a.isBold));
      if (boldDiff !== 0) return boldDiff;
      return (b.postCount ?? 0) - (a.postCount ?? 0);
    });

  const displayTags =
    exploreTags.length > 0
      ? exploreTags
      : tags.slice().sort((a, b) => {
          const sortDiff = (b.sortOrder ?? 0) - (a.sortOrder ?? 0);
          if (sortDiff !== 0) return sortDiff;
          return (b.postCount ?? 0) - (a.postCount ?? 0);
        });

  if (tagsLoading && !selectedTagSlug) {
    return (
      <>
        <BlogFeedShimmer />
        <MobileTabBarWithSuspense reserveSpace={false} />
      </>
    );
  }

  if (selectedTagSlug) {
    return <BlogTagPageView slug={selectedTagSlug} onBack={handleClearTag} />;
  }

  return (
    <div className="mx-auto min-h-screen max-w-md overflow-x-hidden bg-[#f4f5f7] pb-24" dir="rtl">
      <MobileTabBarWithSuspense reserveSpace={false} />

      <div
        ref={headerRef}
        className="fixed inset-x-0 top-0 mx-auto w-full max-w-md bg-white"
        style={{ zIndex: Z_INDEX.appHeader }}
      >
        <div className="border-b border-gray-100">
          <BlogSearchHeader
            value={searchInput}
            onChange={setSearchInput}
            onSubmit={handleSearchSubmit}
            onClear={handleSearchClear}
          />
        </div>

        {headlinesLoading && headlines.length === 0 && previewPosts.length === 0 ? (
          <div className="h-10 animate-pulse bg-rose-500/80" />
        ) : (
          <BlogBreakingNews
            headlines={headlines}
            fallbackPosts={previewPosts}
            fullBleed
          />
        )}
      </div>

      <div className="pt-23">
        {displayTags.length === 0 ? (
          <div className="flex flex-col items-center justify-center px-4 py-20 text-center">
            <Search className="mb-4 text-gray-300" size={56} />
            <p className="text-sm text-gray-500">
              {searchParam
                ? "موضوعی با این جستجو پیدا نشد."
                : "فعلاً موضوعی ثبت نشده است."}
            </p>
          </div>
        ) : (
          <BlogExploreMosaic tags={displayTags} />
        )}
      </div>
    </div>
  );
};

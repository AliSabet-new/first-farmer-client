"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { parseAsString, useQueryState } from "nuqs";

import { ArticleListCard } from "@/features/articles/components/article-list-card.view";
import { ArticlePageHeader } from "@/features/articles/components/article-page-header.view";
import { ArticleSearchBar } from "@/features/articles/components/article-search-bar.view";
import { useArticleHeadlines } from "@/features/articles/api/use-article-headlines.api";
import { useArticlesFeed } from "@/features/articles/api/use-articles-feed.api";
import { NewsRotator } from "@/features/home/components/landing-news/components/news-rotator";
import type { LandingNewsItem } from "@/features/home/components/landing-news/api/landing-news.types";

function SectionHeader({ title }: { title: string }) {
  return (
    <div className="flex items-center gap-2 px-3 pt-4">
      <span aria-hidden className="block h-5 w-1 rounded-full bg-newreezGreen" />
      <span className="font-semibold text-gray-900">{title}</span>
    </div>
  );
}

export const ArticlesFeedView = () => {
  const [searchParam, setSearchParam] = useQueryState("q", parseAsString);
  const [kindParam, setKindParam] = useQueryState("kind", parseAsString);
  const [searchInput, setSearchInput] = useState(searchParam ?? "");
  const [searchFocused, setSearchFocused] = useState(false);
  const loadMoreRef = useRef<HTMLDivElement | null>(null);

  const selectedKind =
    kindParam === "NEWS" || kindParam === "ARTICLE" ? kindParam : null;

  const activeSearch = searchParam?.trim() || undefined;
  const isSearchMode = searchFocused || Boolean(activeSearch);

  const { data: headlines = [], isLoading: headlinesLoading } = useArticleHeadlines(6, {
    enabled: !isSearchMode,
  });

  const browseFeed = useArticlesFeed(
    { kind: selectedKind },
    { enabled: !isSearchMode },
  );

  const searchFeed = useArticlesFeed(
    { search: activeSearch, kind: selectedKind },
    { enabled: isSearchMode && Boolean(activeSearch) },
  );

  const {
    items,
    isInitialLoading,
    isEmpty,
    isError,
    canLoadMore,
    fetchNextPage,
    isFetchingNextPage,
  } = isSearchMode && activeSearch ? searchFeed : browseFeed;

  useEffect(() => {
    setSearchInput(searchParam ?? "");
  }, [searchParam]);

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
      if (!searchInput.trim() && !searchParam?.trim()) {
        setSearchFocused(false);
      }
    }, 120);
  }, [searchInput, searchParam]);

  const showHeadlines = !isSearchMode && !selectedKind && headlines.length > 0;
  const rotatorItems: LandingNewsItem[] = headlines
    .filter((item) => Boolean(item.coverImageUrl))
    .map((item) => {
      const firstTag = item.tags.find((tag) => tag.name?.trim() && tag.slug?.trim());

      return {
        id: item.id,
        title: item.title,
        tag: firstTag ? { name: firstTag.name, slug: firstTag.slug } : null,
      };
    });

  const listTitle = isSearchMode
    ? activeSearch
      ? "نتایج جستجو"
      : "جستجو"
    : "بروزترین اخبار";

  const showResults = !isSearchMode || Boolean(activeSearch);

  return (
    <div className="mx-auto min-h-screen max-w-md overflow-x-hidden bg-white pb-20">
      <ArticlePageHeader title="اخبار و مقالات" />

      <ArticleSearchBar
        value={searchInput}
        onChange={setSearchInput}
        onSubmit={handleSearchSubmit}
        onClear={handleSearchClear}
        onFocus={handleSearchFocus}
        onBlur={handleSearchBlur}
      />

      {!isSearchMode ? (
        <div className="flex gap-2 px-3 pb-2" dir="rtl">
          {[
            { value: null, label: "همه" },
            { value: "NEWS", label: "اخبار" },
            { value: "ARTICLE", label: "مقالات" },
          ].map((option) => {
            const active = selectedKind === option.value;
            return (
              <button
                key={option.label}
                type="button"
                onClick={() => void setKindParam(option.value)}
                className={`rounded-full border px-3 py-1.5 text-xs ${
                  active
                    ? "border-emerald-600 bg-emerald-600 text-white"
                    : "border-gray-200 text-gray-600"
                }`}
              >
                {option.label}
              </button>
            );
          })}
        </div>
      ) : null}

      {showHeadlines && !headlinesLoading ? (
        <section className="border-b border-gray-100 pb-4">
          <SectionHeader title="سرخط خبرها" />
          <div className="mt-2">
            <NewsRotator items={rotatorItems} />
          </div>
        </section>
      ) : null}

      {showResults ? (
        <>
          <SectionHeader title={listTitle} />

          {activeSearch ? (
            <p className="px-3 pb-2 text-xs text-gray-600">
              نتایج برای «<span className="font-semibold text-gray-900">{activeSearch}</span>»
            </p>
          ) : null}

          {isInitialLoading ? (
            <div className="space-y-3 px-2 py-3">
              {Array.from({ length: 5 }).map((_, index) => (
                <div
                  key={index}
                  className="h-28 animate-pulse rounded-lg border border-gray-100 bg-gray-100"
                />
              ))}
            </div>
          ) : isError ? (
            <div className="px-3 py-10 text-center text-sm text-red-700">خطا در بارگذاری اخبار</div>
          ) : isEmpty ? (
            <div className="px-3 py-12 text-center text-sm text-gray-500">
              {activeSearch ? "خبری با این عبارت یافت نشد." : "فعلاً خبری منتشر نشده است."}
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-3 px-2 pb-2">
              {items.map((item) => (
                <ArticleListCard key={item.id} item={item} />
              ))}
            </div>
          )}

          {canLoadMore ? (
            <div ref={loadMoreRef} className="py-6 text-center text-xs text-gray-400">
              {isFetchingNextPage ? "در حال بارگذاری..." : ""}
            </div>
          ) : items.length > 0 ? (
            <p className="py-6 text-center text-xs text-gray-400">همه خبرها نمایش داده شد</p>
          ) : null}
        </>
      ) : (
        <div className="px-3 py-10 text-center">
          <p className="text-sm font-medium text-gray-800">جستجو در اخبار و مقالات</p>
          <p className="mt-2 text-xs leading-6 text-gray-500">
            عبارت مورد نظر را وارد کنید و دکمه جستجو را بزنید.
          </p>
        </div>
      )}
    </div>
  );
};

"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { parseAsString, useQueryState } from "nuqs";

import { ArticleListCard } from "@/features/articles/components/article-list-card.view";
import { ArticlePageHeader } from "@/features/articles/components/article-page-header.view";
import { ArticleSearchBar } from "@/features/articles/components/article-search-bar.view";
import { ArticlesFeedShimmer } from "@/features/articles/components/articles-feed-shimmer.view";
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
  const [searchParam, setSearchParam] = useQueryState("q", parseAsString.withDefault(""));
  const [kindParam, setKindParam] = useQueryState("kind", parseAsString);
  const [searchInput, setSearchInput] = useState(searchParam);
  const loadMoreRef = useRef<HTMLDivElement | null>(null);

  const selectedKind =
    kindParam === "NEWS" || kindParam === "ARTICLE" ? kindParam : null;

  const { data: headlines = [], isLoading: headlinesLoading } = useArticleHeadlines(6);
  const {
    items,
    isInitialLoading,
    isEmpty,
    isError,
    canLoadMore,
    fetchNextPage,
    isFetchingNextPage,
  } = useArticlesFeed({ search: searchParam || undefined, kind: selectedKind });

  useEffect(() => {
    setSearchInput(searchParam);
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
    void setSearchParam(searchInput.trim() || null);
  }, [searchInput, setSearchParam]);

  const handleSearchClear = useCallback(() => {
    setSearchInput("");
    void setSearchParam(null);
  }, [setSearchParam]);

  if (isInitialLoading) {
    return <ArticlesFeedShimmer />;
  }

  const showHeadlines = !searchParam && !selectedKind && headlines.length > 0;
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

  return (
    <div className="mx-auto min-h-screen max-w-md overflow-x-hidden bg-white pb-20">
      <ArticlePageHeader title="اخبار و مقالات" />

      <ArticleSearchBar
        value={searchInput}
        onChange={setSearchInput}
        onSubmit={handleSearchSubmit}
        onClear={handleSearchClear}
      />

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
                active ? "border-emerald-600 bg-emerald-600 text-white" : "border-gray-200 text-gray-600"
              }`}
            >
              {option.label}
            </button>
          );
        })}
      </div>

      {showHeadlines && !headlinesLoading ? (
        <section className="border-b border-gray-100 pb-4">
          <SectionHeader title="سرخط خبرها" />
          <div className="mt-2">
            <NewsRotator items={rotatorItems} />
          </div>
        </section>
      ) : null}

      <SectionHeader title={searchParam ? "نتایج جستجو" : "بروزترین اخبار"} />

      {searchParam ? (
        <p className="px-3 pb-2 text-xs text-gray-600">
          نتایج برای «<span className="font-semibold text-gray-900">{searchParam}</span>»
        </p>
      ) : null}

      {isError ? (
        <div className="px-3 py-10 text-center text-sm text-red-700">خطا در بارگذاری اخبار</div>
      ) : isEmpty ? (
        <div className="px-3 py-12 text-center text-sm text-gray-500">
          {searchParam ? "خبری با این عبارت یافت نشد." : "فعلاً خبری منتشر نشده است."}
        </div>
      ) : (
        <div className="divide-y divide-gray-100 border-t border-gray-100">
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
    </div>
  );
};

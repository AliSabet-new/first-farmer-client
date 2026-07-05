"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { parseAsInteger, parseAsString, useQueryState } from "nuqs";
import { Search } from "lucide-react";

import { MobileTabBarWithSuspense } from "@/components/mobile-tab-bar";
import { useBlogCategories } from "@/features/blog/api/use-blog-categories.api";
import { useBlogFeed } from "@/features/blog/api/use-blog-feed.api";
import { useBlogRecommended } from "@/features/blog/api/use-blog-recommended.api";
import { useBlogSpotlight } from "@/features/blog/api/use-blog-spotlight.api";
import { BlogActiveFilters } from "@/features/blog/components/blog-active-filters.view";
import { BlogCategoryChips } from "@/features/blog/components/blog-category-chips.view";
import { BlogFeedShimmer } from "@/features/blog/components/blog-feed-shimmer.view";
import { BlogListCard } from "@/features/blog/components/blog-list-card.view";
import { BlogRecommendedRow } from "@/features/blog/components/blog-recommended-row.view";
import { BlogSearchHeader } from "@/features/blog/components/blog-search-header.view";
import { BlogSpotlightHero } from "@/features/blog/components/blog-spotlight-hero.view";

export const BlogFeedView = () => {
  const [searchParam, setSearchParam] = useQueryState("q", parseAsString.withDefault(""));
  const [categoryParam, setCategoryParam] = useQueryState("category", parseAsInteger);
  const [searchInput, setSearchInput] = useState(searchParam);
  const loadMoreRef = useRef<HTMLDivElement | null>(null);

  const { data: categories = [], isLoading: categoriesLoading } = useBlogCategories();
  const { spotlight, isLoading: spotlightLoading } = useBlogSpotlight();

  const selectedCategoryId = useMemo(() => {
    if (categoryParam && categories.some((category) => category.id === categoryParam)) {
      return categoryParam;
    }

    return null;
  }, [categoryParam, categories]);

  const selectedCategoryName = categories.find((category) => category.id === selectedCategoryId)?.name ?? null;

  const feedFilters = useMemo(
    () => ({
      search: searchParam || undefined,
      categoryId: selectedCategoryId,
      excludeId: !searchParam && !selectedCategoryId ? spotlight?.id : null,
    }),
    [searchParam, selectedCategoryId, spotlight?.id],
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

  const { items: recommended, isLoading: recommendedLoading } = useBlogRecommended(
    spotlight?.id,
    6,
  );

  const showSpotlightSection = !searchParam && !selectedCategoryId && (spotlightLoading || spotlight);
  const showRecommendedSection =
    !searchParam && !selectedCategoryId && (recommendedLoading || recommended.length > 0);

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

  const handleCategorySelect = useCallback(
    (categoryId: number | null) => {
      void setCategoryParam(categoryId);
    },
    [setCategoryParam],
  );

  const handleClearCategory = useCallback(() => {
    void setCategoryParam(null);
  }, [setCategoryParam]);

  if (isInitialLoading && categoriesLoading && spotlightLoading) {
    return <BlogFeedShimmer />;
  }

  return (
    <div className="mx-auto min-h-screen max-w-md overflow-x-hidden bg-white pb-20">
      <MobileTabBarWithSuspense />

      <div className="fixed top-0 z-50 w-full max-w-md border-b border-gray-100 bg-white">
        <BlogSearchHeader
          value={searchInput}
          onChange={setSearchInput}
          onSubmit={handleSearchSubmit}
          onClear={handleSearchClear}
        />

        <div className="flex min-h-[44px] items-center gap-2 px-2 pb-2">
          <div className="min-w-0 flex-1">
            <BlogCategoryChips
              categories={categories}
              selectedCategoryId={selectedCategoryId}
              onSelect={handleCategorySelect}
              loading={categoriesLoading}
            />
          </div>

          <BlogActiveFilters
            search={searchParam || undefined}
            categoryName={selectedCategoryName}
            onClearSearch={handleSearchClear}
            onClearCategory={handleClearCategory}
          />
        </div>
      </div>

      <div className="pt-[118px]">
        {showSpotlightSection ? (
          spotlightLoading ? (
            <div className="mx-2 mt-4 h-48 animate-pulse rounded-xl bg-gray-200" />
          ) : spotlight ? (
            <BlogSpotlightHero post={spotlight} />
          ) : null
        ) : null}

        {showRecommendedSection ? (
          <section className="mt-6">
            <h2 className="mb-2 pr-3 text-sm font-semibold text-gray-700">پیشنهادی برای شما</h2>
            {recommendedLoading ? (
              <div className="mx-2 h-52 animate-pulse rounded-xl bg-gray-200" />
            ) : (
              <BlogRecommendedRow items={recommended} spaceBetween={12} />
            )}
          </section>
        ) : null}

        <section className="mt-4 space-y-3 px-2 pb-4">
          {searchParam ? (
            <p className="px-1 pb-1 text-xs text-gray-600">
              نتایج برای «<span className="font-semibold text-gray-900">{searchParam}</span>»
            </p>
          ) : null}

          {isError ? (
            <div className="rounded-xl border border-red-100 bg-red-50 px-4 py-10 text-center text-sm text-red-700">
              خطا در بارگذاری مقالات
            </div>
          ) : isEmpty ? (
            <div className="flex flex-col items-center justify-center px-4 py-16 text-center">
              <Search className="mb-4 text-gray-300" size={56} />
              <p className="text-sm text-gray-500">
                {searchParam || selectedCategoryId
                  ? "موردی با فیلترهای انتخابی یافت نشد."
                  : "فعلاً مقاله‌ای منتشر نشده است."}
              </p>
            </div>
          ) : (
            items.map((post) => <BlogListCard key={post.id} post={post} />)
          )}

          {canLoadMore ? (
            <div ref={loadMoreRef} className="py-4 text-center text-xs text-gray-400">
              {isFetchingNextPage ? "در حال بارگذاری..." : ""}
            </div>
          ) : items.length > 0 ? (
            <p className="py-4 text-center text-xs text-gray-400">همه مقالات نمایش داده شد</p>
          ) : null}
        </section>
      </div>
    </div>
  );
};

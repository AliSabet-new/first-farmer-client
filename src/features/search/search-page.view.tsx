"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { ChevronRight, Loader2, Search, X } from "lucide-react";
import { parseAsString, useQueryState } from "nuqs";

import { MobileTabBarWithSuspense } from "@/components/mobile-tab-bar";
import { SearchResultItem } from "@/components/app-header/components/search-result-item";
import { Shimmer } from "@/components/ui/shimmer";
import { useSearchList } from "@/features/search/api/use-search-list.api";
import { useSearchSuggestions } from "@/features/search/api/use-search-suggestions.api";
import { useSearchPageSession } from "@/features/search/hooks/use-search-page-session";
import { SEARCH_QUERY_PARAM } from "@/features/search/search.params";
import { combineSearchResults, filterSearchResults } from "@/lib/search-utils";
import { cn } from "@/lib/utils";

import type { SearchFilter } from "@/features/search/api/search-list/types";

const FILTER_OPTIONS: { id: SearchFilter; label: string }[] = [
  { id: "all", label: "همه" },
  { id: "properties", label: "فقط محصولات" },
  { id: "ads", label: "فقط آگهی‌ها" },
];

export const SearchPageView = () => {
  const router = useRouter();
  const [query, setQuery] = useQueryState(
    SEARCH_QUERY_PARAM,
    parseAsString.withDefault(""),
  );
  const [inputValue, setInputValue] = useState(query || "");
  const [activeFilter, setActiveFilter] = useState<SearchFilter>("all");
  const inputRef = useRef<HTMLInputElement>(null);

  const { data, isLoading, isFetching, error } = useSearchList();
  const { data: suggestions } = useSearchSuggestions();
  const { scrollContainerRef, saveSessionBeforeNavigate, clearSavedSession } =
    useSearchPageSession({
      data,
    });

  useEffect(() => {
    setInputValue(query || "");
  }, [query]);

  const results = useMemo(() => {
    if (!data?.data) return [];

    return filterSearchResults(combineSearchResults(data.data), activeFilter);
  }, [activeFilter, data]);

  const hasResults =
    (data?.data.ads.length ?? 0) > 0 || (data?.data.properties.length ?? 0) > 0;
  const hasQuery = Boolean(query?.trim());
  const showPopularTerms =
    (suggestions?.terms.length ?? 0) > 0 &&
    (!hasQuery || (!isLoading && !isFetching && !hasResults));

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    void setQuery(inputValue.trim() || null);
    inputRef.current?.blur();
  };

  const handleClear = () => {
    setInputValue("");
    void setQuery(null);
    clearSavedSession();
    inputRef.current?.focus();
  };

  const handlePopularTermClick = (term: string) => {
    setInputValue(term);
    void setQuery(term);
  };

  return (
    <div className="mx-auto flex h-dvh max-w-md flex-col overflow-hidden bg-gray-50" dir="rtl">
      <div className="sticky top-0 z-10 shrink-0 border-b border-gray-100 bg-white">
        <div className="flex items-center justify-between px-4 py-3">
          <button
            type="button"
            onClick={() => router.back()}
            className="-mr-2 rounded-full p-2 transition-colors hover:bg-gray-100"
            aria-label="بازگشت"
          >
            <ChevronRight size={24} className="text-gray-700" />
          </button>
          <h1 className="text-base font-semibold text-gray-800">جستجو</h1>
          <div className="w-10" />
        </div>

        <form onSubmit={handleSubmit} className="px-4 pb-4">
          <div className="relative">
            <Search
              className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400"
              size={20}
            />
            <input
              ref={inputRef}
              dir="rtl"
              type="text"
              value={inputValue}
              onChange={(event) => setInputValue(event.target.value)}
              placeholder="جستجوی محصولات، آگهی‌ها و..."
              className="w-full rounded-xl border border-gray-200 bg-gray-50 py-3 pr-11 pl-10 text-right focus:border-transparent focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
            {inputValue ? (
              <button
                type="button"
                onClick={handleClear}
                className="absolute left-2 top-1/2 -translate-y-1/2 rounded-full p-1.5 text-gray-500 transition-colors hover:bg-gray-200 hover:text-gray-700"
                aria-label="پاک کردن جستجو"
              >
                <X size={18} />
              </button>
            ) : isLoading || isFetching ? (
              <div className="absolute left-3 top-1/2 -translate-y-1/2">
                <Loader2 className="size-5 animate-spin text-gray-400" />
              </div>
            ) : null}
          </div>
        </form>
      </div>

      {showPopularTerms ? (
        <div className="shrink-0 bg-gray-50">
          <span className="my-2 block px-4 text-xs font-semibold text-gray-500">
            {suggestions?.title ?? "جستجوهای پرطرفدار :"}
          </span>
          <div className="flex flex-wrap items-center gap-2 px-4 pb-3">
            {(suggestions?.terms ?? []).map((term) => (
              <button
                key={term}
                type="button"
                onClick={() => handlePopularTermClick(term)}
                className="rounded-full bg-gray-100 px-3 py-1.5 text-center text-xs font-medium text-gray-600 transition-all hover:bg-gray-200 active:scale-95"
              >
                {term}
              </button>
            ))}
          </div>
        </div>
      ) : null}

      {hasResults ? (
        <div className="flex shrink-0 gap-2 border-b border-gray-100 bg-white px-4 pb-3">
          {FILTER_OPTIONS.map((option) => (
            <button
              key={option.id}
              type="button"
              onClick={() => setActiveFilter(option.id)}
              className={cn(
                "rounded-lg px-4 py-2 text-sm font-medium transition-all duration-200",
                activeFilter === option.id
                  ? "bg-emerald-600 text-white shadow-sm"
                  : "bg-gray-100 text-gray-700 hover:bg-gray-200",
              )}
            >
              {option.label}
            </button>
          ))}
        </div>
      ) : null}

      <div
        ref={scrollContainerRef}
        className="min-h-0 flex-1 overflow-y-auto px-4 py-4"
      >
        {!hasQuery ? (
          <div className="flex min-h-full flex-col items-center justify-center py-16 text-center">
            <Search className="mb-4 size-16 text-gray-300" />
            <p className="text-gray-500">برای جستجو، کلمه کلیدی خود را وارد کنید</p>
          </div>
        ) : isLoading || isFetching ? (
          <div className="space-y-3">
            {Array.from({ length: 5 }).map((_, index) => (
              <div
                key={index}
                className="flex gap-4 rounded-xl border border-gray-100 bg-white p-3"
              >
                <Shimmer className="size-20 shrink-0 rounded-lg" delayMs={index * 40} />
                <div className="flex-1 space-y-2 py-1">
                  <Shimmer className="h-4 w-3/4" delayMs={index * 40 + 20} />
                  <Shimmer className="h-3 w-1/2" delayMs={index * 40 + 40} />
                  <Shimmer className="h-3 w-1/3" delayMs={index * 40 + 60} />
                </div>
              </div>
            ))}
          </div>
        ) : error ? (
          <div className="flex min-h-full items-center justify-center py-16 text-center">
            <p className="text-red-500">خطا در دریافت نتایج. لطفاً دوباره تلاش کنید.</p>
          </div>
        ) : results.length > 0 ? (
          <div className="space-y-3">
            {results.map((item) => (
              <SearchResultItem
                key={`${item.type}-${item.id}`}
                item={item}
                imageSize="lg"
                onNavigate={saveSessionBeforeNavigate}
              />
            ))}
          </div>
        ) : data?.data ? (
          <div className="flex min-h-full flex-col items-center justify-center py-16 text-center">
            <Search className="mb-4 size-16 text-gray-300" />
            <p className="text-gray-500">نتیجه‌ای یافت نشد</p>
          </div>
        ) : null}
      </div>

      <MobileTabBarWithSuspense />
    </div>
  );
};

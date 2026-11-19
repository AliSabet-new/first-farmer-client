"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  ChevronRight,
  Clock3,
  Loader2,
  Package,
  Search,
  ShoppingBag,
  X,
} from "lucide-react";
import { FaArrowTrendUp } from "react-icons/fa6";
import { parseAsBoolean, parseAsString, parseAsStringEnum, useQueryState } from "nuqs";

import { SearchResultItem } from "@/components/app-header/components/search-result-item";
import { MobileTabBarWithSuspense } from "@/components/mobile-tab-bar";
import { Skeleton } from "@/components/ui/skeleton";
import { useSearchList } from "@/features/search/api/use-search-list.api";
import { useSearchSuggestions } from "@/features/search/api/use-search-suggestions.api";
import { SearchCorrectionStrip } from "@/features/search/components/search-correction-strip.view";
import { useRecentSearches } from "@/features/search/hooks/use-recent-searches";
import {
  consumeSearchPageSkipAutofocus,
  useSearchPageSession,
} from "@/features/search/hooks/use-search-page-session";
import {
  SEARCH_FORCE_ORIGINAL_PARAM,
  SEARCH_QUERY_PARAM,
  SEARCH_SCOPE_PARAM,
  SEARCH_SCOPE_VALUES,
} from "@/features/search/search.params";
import { useDebounce } from "@/hooks/use-debounce";
import { useNavigateBack } from "@/hooks/use-navigate-back";
import { persianIncludes } from "@/lib/persian-search";
import { combineSearchResults, filterSearchResults } from "@/lib/search-utils";
import { cn } from "@/lib/utils";

import type { SearchFilter } from "@/features/search/api/search-list/types";

const SUGGEST_LIMIT = 6;

const SCOPE_LABEL: Record<SearchFilter, string> = {
  all: "همه نتایج",
  properties: "محصولات",
  ads: "آگهی‌ها",
};

export const SearchPageView = () => {
  const goBack = useNavigateBack("/");
  const inputRef = useRef<HTMLInputElement>(null);

  const [query, setQuery] = useQueryState(
    SEARCH_QUERY_PARAM,
    parseAsString.withDefault(""),
  );
  const [scope, setScope] = useQueryState(
    SEARCH_SCOPE_PARAM,
    parseAsStringEnum([...SEARCH_SCOPE_VALUES]),
  );
  const [, setForceOriginal] = useQueryState(
    SEARCH_FORCE_ORIGINAL_PARAM,
    parseAsBoolean.withDefault(false),
  );

  const [inputValue, setInputValue] = useState(query || "");
  const isInputFocusedRef = useRef(false);
  const debouncedInput = useDebounce(inputValue.trim(), 350);
  const trimmed = inputValue.trim();
  const hasQuery = trimmed.length > 0;
  const showingResults = scope !== null && Boolean(query?.trim());

  // Keep URL `q` in sync while typing (replace). Ignore stale debounce after clear/edit.
  useEffect(() => {
    if (debouncedInput !== inputValue.trim()) return;
    if (debouncedInput === (query || "").trim()) return;
    void setQuery(debouncedInput || null, { history: "replace" });
  }, [debouncedInput, inputValue, query, setQuery]);

  // Sync URL → input only when the field isn't being edited (back/restore/share).
  useEffect(() => {
    if (isInputFocusedRef.current) return;
    setInputValue(query || "");
  }, [query]);

  useEffect(() => {
    // Fresh open from landing: focus so users can type. Returning from a result
    // item must not refocus — that pops the mobile keyboard again.
    if (consumeSearchPageSkipAutofocus()) return;
    if ((query || "").trim()) return;
    const id = window.setTimeout(() => inputRef.current?.focus(), 50);
    return () => window.clearTimeout(id);
    // Intentionally mount-only: use the URL query from the first paint.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const { data, isLoading, isFetching, error } = useSearchList();
  const { data: suggestions } = useSearchSuggestions();
  const { recent, addRecent, removeRecent } = useRecentSearches();
  const { scrollContainerRef, saveSessionBeforeNavigate, clearSavedSession } =
    useSearchPageSession({ data });

  const productSuggestions = useMemo(
    () =>
      (data?.data.properties ?? [])
        .map((item) => ({ id: item.id, title: item.name?.trim() || "" }))
        .filter((item) => item.title)
        .slice(0, SUGGEST_LIMIT),
    [data],
  );

  const adSuggestions = useMemo(
    () =>
      (data?.data.ads ?? [])
        .map((item) => ({ id: item.id, title: item.title?.trim() || "" }))
        .filter((item) => item.title)
        .slice(0, SUGGEST_LIMIT),
    [data],
  );

  const results = useMemo(() => {
    if (!data?.data || !scope) return [];
    return filterSearchResults(combineSearchResults(data.data), scope);
  }, [data, scope]);

  const popularTerms = useMemo(() => {
    const terms = suggestions?.terms ?? [];
    if (!hasQuery) return terms;
    return terms.filter((term) => persianIncludes(term, trimmed));
  }, [hasQuery, suggestions?.terms, trimmed]);

  const popularTitle = useMemo(() => {
    const toFaDigits = (value: string) =>
      value.replace(/[0-9]/g, (digit) => "۰۱۲۳۴۵۶۷۸۹"[Number(digit)]!);

    const raw = (suggestions?.title ?? "").replace(/[:：]\s*$/u, "").trim();
    if (!raw || raw === "جستجوهای پرطرفدار") {
      return "جستجوهای پرطرفدار";
    }
    return toFaDigits(raw);
  }, [suggestions?.title]);

  const handleInputChange = (value: string) => {
    setInputValue(value);
    if (!value.trim()) {
      void setQuery(null, { history: "replace" });
      void setScope(null, { history: "replace" });
      clearSavedSession();
      return;
    }
    // Typing returns to suggest rows until user commits a scope
    if (scope !== null) {
      void setScope(null, { history: "replace" });
    }
  };

  const runSearch = (
    nextScope: SearchFilter,
    term?: string,
    options?: { forceOriginal?: boolean },
  ) => {
    const q = (term ?? trimmed).trim();
    if (!q) return;
    if (term !== undefined) setInputValue(term);
    addRecent(q);
    void setForceOriginal(options?.forceOriginal ? true : null, {
      history: "replace",
    });
    void setQuery(q, { history: "replace" });
    void setScope(nextScope, { history: "push" });
    inputRef.current?.blur();
  };

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    if (!trimmed) return;
    runSearch("all");
  };

  const handleClear = () => {
    setInputValue("");
    void setQuery(null, { history: "replace" });
    void setScope(null, { history: "replace" });
    clearSavedSession();
    // Keep focus so URL→input sync does not restore while clearing
    isInputFocusedRef.current = true;
    inputRef.current?.focus();
  };

  const isBusy =
    (isLoading || isFetching) && Boolean(query?.trim()) && showingResults;

  return (
    <div
      className="mx-auto flex h-dvh max-w-md flex-col overflow-hidden bg-background"
      dir="rtl"
    >
      <header className="shrink-0 border-b border-border/70 bg-background px-2 pb-3 pt-[max(0.5rem,env(safe-area-inset-top))]">
        <form className="flex items-center gap-1" onSubmit={handleSubmit}>
          <button
            type="button"
            onClick={goBack}
            className="flex size-10 shrink-0 items-center justify-center rounded-full text-muted-foreground transition hover:bg-muted hover:text-foreground"
            aria-label="بازگشت"
          >
            <ChevronRight className="size-5" />
          </button>

          <div className="relative min-w-0 flex-1">
            <Search className="pointer-events-none absolute right-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <input
              ref={inputRef}
              type="text"
              value={inputValue}
              onChange={(event) => handleInputChange(event.target.value)}
              onFocus={() => {
                isInputFocusedRef.current = true;
              }}
              onBlur={() => {
                isInputFocusedRef.current = false;
              }}
              placeholder="دنبال چه چیزی هستی؟"
              enterKeyHint="search"
              autoComplete="off"
              autoCorrect="off"
              spellCheck={false}
              className={cn(
                "h-11 w-full rounded-full border border-border/80 bg-muted/40 pr-10 text-[13px] font-medium text-foreground",
                "placeholder:text-muted-foreground/70 focus:border-primary/35 focus:bg-background focus:outline-none",
                trimmed ? "pl-10" : "pl-4",
              )}
            />
            {trimmed ? (
              <button
                type="button"
                onMouseDown={(event) => event.preventDefault()}
                onClick={handleClear}
                className="absolute left-2 top-1/2 flex size-7 -translate-y-1/2 items-center justify-center rounded-full text-muted-foreground hover:bg-muted hover:text-foreground"
                aria-label="پاک کردن"
              >
                <X className="size-4" />
              </button>
            ) : null}
          </div>

          <button
            type="submit"
            disabled={!hasQuery}
            className={cn(
              "flex size-10 shrink-0 items-center justify-center rounded-full transition active:scale-95",
              hasQuery
                ? "bg-primary text-primary-foreground"
                : "bg-muted text-muted-foreground",
            )}
            aria-label="جستجو"
          >
            <Search className="size-4" strokeWidth={2.4} />
          </button>
        </form>
      </header>

      <div
        ref={scrollContainerRef}
        className="min-h-0 flex-1 overflow-y-auto overscroll-contain pb-24"
      >
        {!hasQuery ? (
          <div className="space-y-5 px-4 py-6">
            {recent.length > 0 ? (
              <div>
                <p className="mb-3 text-[13px] font-bold tracking-tight text-foreground">
                  جستجوهای اخیر
                </p>
                <div className="flex flex-wrap gap-2">
                  {recent.map((term) => (
                    <span
                      key={term}
                      className="inline-flex max-w-full items-center gap-1 rounded-full border border-border/70 bg-background pl-1.5 pr-2.5 py-1 text-xs font-medium text-foreground/85"
                    >
                      <button
                        type="button"
                        onClick={() => runSearch("all", term)}
                        className="inline-flex min-w-0 items-center gap-1.5"
                      >
                        <Clock3 className="size-3 shrink-0 text-muted-foreground/65" />
                        <span className="truncate">{term}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => removeRecent(term)}
                        className="flex size-5 shrink-0 items-center justify-center rounded-full text-muted-foreground transition hover:bg-muted hover:text-foreground"
                        aria-label={`حذف ${term}`}
                      >
                        <X className="size-3" />
                      </button>
                    </span>
                  ))}
                </div>
              </div>
            ) : null}

            {popularTerms.length > 0 ? (
              <div>
                <div className="mb-3">
                  <p className="text-[13px] font-bold tracking-tight text-foreground">
                    {popularTitle}
                  </p>
                  <span className="text-xs text-muted-foreground">
                 بیشترین جست‌وجوی کاربران در 30 روز اخیر           </span>
                </div>
                <div className="flex flex-wrap gap-2">
                  {popularTerms.map((term) => (
                    <button
                      key={term}
                      type="button"
                      onClick={() => runSearch("all", term)}
                      className="inline-flex max-w-full items-center gap-1.5 rounded-full border border-border/70 bg-background px-2.5 py-1 text-xs font-medium text-foreground/85 transition hover:border-primary/35 hover:text-primary"
                    >
                      <FaArrowTrendUp className="size-3 shrink-0 text-muted-foreground/65" />
                      <span className="truncate">{term}</span>
                    </button>
                  ))}
                </div>
              </div>
            ) : recent.length === 0 ? (
              <div className="py-10 text-center">
                <Search className="mx-auto mb-3 size-10 text-muted-foreground/35" />
                <p className="text-sm text-muted-foreground">
                  برای جستجو، کلمه کلیدی خود را وارد کنید
                </p>
              </div>
            ) : null}
          </div>
        ) : showingResults ? (
          <div className="space-y-3 px-4 py-4 pb-8">
            <div className="flex items-center justify-between gap-2">
              <p className="text-[12px] font-semibold text-muted-foreground">
                {SCOPE_LABEL[scope]} برای «{query?.trim()}»
              </p>
              <button
                type="button"
                onClick={() => setScope(null, { history: "replace" })}
                className="text-[11px] font-medium text-primary"
              >
                پیشنهادها
              </button>
            </div>

            <SearchCorrectionStrip
              correction={data?.data.correction}
              onSearchSuggestion={(term) => runSearch(scope ?? "all", term)}
              onSearchOriginal={() =>
                runSearch(scope ?? "all", query?.trim() || trimmed, {
                  forceOriginal: true,
                })
              }
            />

            <div className="flex gap-2">
              {(
                [
                  { id: "all", label: "همه" },
                  { id: "properties", label: "محصولات" },
                  { id: "ads", label: "آگهی‌ها" },
                ] as const
              ).map((option) => (
                <button
                  key={option.id}
                  type="button"
                  onClick={() => setScope(option.id, { history: "replace" })}
                  className={cn(
                    "rounded-lg px-3 py-1.5 text-xs font-medium transition",
                    scope === option.id
                      ? "bg-primary text-primary-foreground"
                      : "bg-muted text-muted-foreground hover:bg-muted/80",
                  )}
                >
                  {option.label}
                </button>
              ))}
            </div>

            {isBusy ? (
              <div className="space-y-2 pt-2">
                {Array.from({ length: 4 }).map((_, index) => (
                  <div
                    key={index}
                    className="flex gap-4 rounded-xl border bg-card p-3"
                  >
                    <Skeleton className="size-16 shrink-0 rounded-lg" />
                    <div className="flex min-w-0 flex-1 flex-col justify-center space-y-2">
                      <Skeleton className="h-4 w-3/4" />
                      <Skeleton className="h-3 w-1/2" />
                    </div>
                  </div>
                ))}
              </div>
            ) : error ? (
              <p className="py-12 text-center text-sm text-destructive">
                خطا در دریافت نتایج. لطفاً دوباره تلاش کنید.
              </p>
            ) : results.length > 0 ? (
              <div className="space-y-2 pt-1">
                {results.map((item) => (
                  <SearchResultItem
                    key={`${item.type}-${item.id}`}
                    item={item}
                    onNavigate={saveSessionBeforeNavigate}
                  />
                ))}
              </div>
            ) : query?.trim() === trimmed ? (
              <div className="rounded-xl border border-border bg-muted/30 py-10 text-center">
                <Search className="mx-auto mb-2 size-10 text-muted-foreground/40" />
                <p className="text-sm text-muted-foreground">
                  نتیجه‌ای یافت نشد
                </p>
              </div>
            ) : (
              <div className="flex items-center justify-center gap-2 py-10 text-sm text-muted-foreground">
                <Loader2 className="size-4 animate-spin" />
                در حال جستجو...
              </div>
            )}
          </div>
        ) : (
          <div className="pb-8">
            <button
              type="button"
              onClick={() => runSearch("properties")}
              className="flex w-full items-center gap-3 px-4 py-3.5 text-right transition hover:bg-muted/60 active:bg-muted"
            >
              <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-emerald-50 text-emerald-700">
                <Package className="size-4" />
              </span>
              <span className="min-w-0 flex-1 text-[13px] leading-6 text-foreground">
                جستجو «<span className="font-bold">{trimmed}</span>» در محصولات
              </span>
              <Search className="size-4 shrink-0 text-muted-foreground/50" />
            </button>

            <button
              type="button"
              onClick={() => runSearch("ads")}
              className="flex w-full items-center gap-3 px-4 py-3.5 text-right transition hover:bg-muted/60 active:bg-muted"
            >
              <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-sky-50 text-sky-700">
                <ShoppingBag className="size-4" />
              </span>
              <span className="min-w-0 flex-1 text-[13px] leading-6 text-foreground">
                جستجو «<span className="font-bold">{trimmed}</span>» در آگهی‌ها
              </span>
              <Search className="size-4 shrink-0 text-muted-foreground/50" />
            </button>

            {(isLoading || isFetching) &&
            productSuggestions.length === 0 &&
            adSuggestions.length === 0 ? (
              <div className="flex items-center justify-center gap-2 border-t border-border/60 py-8 text-sm text-muted-foreground">
                <Loader2 className="size-4 animate-spin" />
                در حال پیشنهاد...
              </div>
            ) : null}

            {productSuggestions.length > 0 ? (
              <section className="border-t border-border/60 pt-1">
                <p className="px-4 py-2 text-[11px] font-semibold text-muted-foreground">
                  محصولات
                </p>
                {productSuggestions.map((item) => (
                  <button
                    key={`p-${item.id}`}
                    type="button"
                    onClick={() => runSearch("properties", item.title)}
                    className="flex w-full items-center gap-3 px-4 py-3 text-right transition hover:bg-muted/60"
                  >
                    <Package className="size-4 shrink-0 text-muted-foreground/70" />
                    <span className="min-w-0 flex-1 truncate text-[13px] text-foreground">
                      {item.title}
                    </span>
                  </button>
                ))}
              </section>
            ) : null}

            {adSuggestions.length > 0 ? (
              <section className="border-t border-border/60 pt-1">
                <p className="px-4 py-2 text-[11px] font-semibold text-muted-foreground">
                  آگهی‌ها
                </p>
                {adSuggestions.map((item) => (
                  <button
                    key={`a-${item.id}`}
                    type="button"
                    onClick={() => runSearch("ads", item.title)}
                    className="flex w-full items-center gap-3 px-4 py-3 text-right transition hover:bg-muted/60"
                  >
                    <ShoppingBag className="size-4 shrink-0 text-muted-foreground/70" />
                    <span className="min-w-0 flex-1 truncate text-[13px] text-foreground">
                      {item.title}
                    </span>
                  </button>
                ))}
              </section>
            ) : null}

            {!isLoading &&
            !isFetching &&
            (query || "").trim() === trimmed &&
            productSuggestions.length === 0 &&
            adSuggestions.length === 0 ? (
              <p className="border-t border-border/60 px-4 py-8 text-center text-sm text-muted-foreground">
                پیشنهادی پیدا نشد — می‌توانید مستقیم جستجو کنید
              </p>
            ) : null}
          </div>
        )}
      </div>

      <MobileTabBarWithSuspense />
    </div>
  );
};

"use client";

import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Loader2, Search, X } from "lucide-react";

import { getSearchList } from "@/features/search/api/search-list";
import { useSearchSuggestions } from "@/features/search/api/use-search-suggestions.api";
import { SearchResultItem } from "@/components/app-header/components/search-result-item";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { useSearchDrawerSession } from "@/hooks/use-search-drawer-session";
import { useDebounce } from "@/hooks/use-debounce";
import { combineSearchResults, filterSearchResults } from "@/lib/search-utils";
import { cn } from "@/lib/utils";
import { useSearchStore } from "@/store/use-search-store";

import type { SearchDrawerProps } from "@/components/app-header/components/search-drawer/types";
import type { SearchFilter } from "@/features/search/api/search-list/types";

const FILTER_OPTIONS: { id: SearchFilter; label: string }[] = [
  { id: "all", label: "همه" },
  { id: "properties", label: "محصولات" },
  { id: "ads", label: "آگهی‌ها" },
];

export const SearchDrawer = ({ open, onOpenChange }: SearchDrawerProps) => {
  const query = useSearchStore((state) => state.query);
  const setQuery = useSearchStore((state) => state.setQuery);
  const debouncedQuery = useDebounce(query.trim(), 350);
  const [activeFilter, setActiveFilter] = useState<SearchFilter>("all");
  const { data, isLoading, isFetching, error } = useQuery({
    queryKey: ["search", debouncedQuery],
    queryFn: () => getSearchList(debouncedQuery),
    enabled: debouncedQuery.length > 0,
  });
  const { data: suggestions } = useSearchSuggestions();
  const { scrollContainerRef, saveSessionBeforeNavigate, clearSavedSession } =
    useSearchDrawerSession({ isOpen: open, data });

  const results = useMemo(() => {
    if (!data?.data) {
      return [];
    }

    return filterSearchResults(combineSearchResults(data.data), activeFilter);
  }, [activeFilter, data]);

  const hasResults =
    (data?.data.ads.length ?? 0) > 0 || (data?.data.properties.length ?? 0) > 0;

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent
        side="bottom"
        className={cn(
          "mx-auto flex h-[98%] w-full max-w-md flex-col rounded-t-[20px] border-0 px-0",
          "[&>button]:hidden",
        )}
      >
        <div className="relative shrink-0 border-b px-4 pb-4 pt-2">
          <button
            type="button"
            onClick={() => onOpenChange(false)}
            className="absolute left-4 top-4 z-10 flex size-10 items-center justify-center rounded-full bg-muted shadow-sm transition-colors hover:bg-muted/80"
            aria-label="بستن"
          >
            <X className="size-[18px] text-muted-foreground" />
          </button>

          <SheetHeader className="pt-2 text-right">
            <SheetTitle className="pr-0 text-lg">جستجو</SheetTitle>
          </SheetHeader>
        </div>

        <div
          ref={scrollContainerRef}
        className="flex min-h-0 flex-1 flex-col overflow-y-auto px-4 pb-4 scrollbar-none [&::-webkit-scrollbar]:hidden"
        >
          <div className="mt-4 shrink-0">
            <div className="relative">
              <Search className="absolute right-3 top-1/2 size-5 -translate-y-1/2 text-muted-foreground" />
              <Input
                type="search"
                value={query}
                onChange={(event) => {
                  const value = event.target.value;
                  setQuery(value);

                  if (!value) {
                    clearSavedSession();
                  }
                }}
                onKeyDown={(event) => {
                  if (event.key === "Enter") {
                    event.currentTarget.blur();
                  }
                }}
                placeholder="جستجوی محصولات، آگهی‌ها و..."
                className="h-12 border-border bg-muted/40 pr-11 text-right"
                dir="rtl"
              />

              {(isLoading || isFetching) && query && (
                <div className="absolute left-3 top-1/2 -translate-y-1/2">
                  <Loader2 className="size-5 animate-spin text-muted-foreground" />
                </div>
              )}
            </div>
          </div>

          {hasResults && (
            <div className="mt-4 flex gap-2 border-b border-border pb-2">
              {FILTER_OPTIONS.map((option) => (
                <Button
                  key={option.id}
                  type="button"
                  size="sm"
                  variant={activeFilter === option.id ? "default" : "secondary"}
                  onClick={() => setActiveFilter(option.id)}
                  className="rounded-lg"
                >
                  {option.label}
                </Button>
              ))}
            </div>
          )}

          <div className="mt-6 flex-1 space-y-6">
          {!query ? (
            <div className="space-y-4 py-8">
              {(suggestions?.terms.length ?? 0) > 0 ? (
                <div>
                  <p className="mb-2 text-xs font-semibold text-muted-foreground">
                    {suggestions?.title ?? "جستجوهای پرطرفدار :"}
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {suggestions?.terms.map((term) => (
                      <button
                        key={term}
                        type="button"
                        onClick={() => setQuery(term)}
                        className="rounded-full bg-muted px-3 py-1.5 text-xs font-medium text-muted-foreground transition hover:bg-muted/80"
                      >
                        {term}
                      </button>
                    ))}
                  </div>
                </div>
              ) : null}
              <div className="text-center">
                <Search className="mx-auto mb-3 size-12 text-muted-foreground/40" />
                <p className="text-sm text-muted-foreground">
                  برای جستجو، کلمه کلیدی خود را وارد کنید
                </p>
              </div>
            </div>
          ) : isLoading || isFetching ? (
              <div className="space-y-2">
                {Array.from({ length: 4 }).map((_, index) => (
                  <div
                    key={index}
                    className="flex gap-4 rounded-lg border bg-card p-2"
                  >
                    <Skeleton className="size-16 shrink-0 rounded-md" />
                    <div className="flex min-w-0 flex-1 flex-col justify-center space-y-1">
                      <Skeleton className="h-4 w-3/4" />
                      <Skeleton className="h-3 w-full" />
                    </div>
                  </div>
                ))}
              </div>
            ) : error ? (
              <div className="py-12 text-center">
                <p className="text-sm text-destructive">
                  خطا در دریافت نتایج. لطفاً دوباره تلاش کنید.
                </p>
              </div>
            ) : results.length > 0 ? (
              <div className="space-y-2">
                {results.map((item) => (
                  <SearchResultItem
                    key={`${item.type}-${item.id}`}
                    item={item}
                    onNavigate={saveSessionBeforeNavigate}
                  />
                ))}
              </div>
            ) : data?.data ? (
              <div className="rounded-lg border border-border bg-muted/30 py-8 text-center">
                <Search className="mx-auto mb-2 size-10 text-muted-foreground/40" />
                <p className="text-sm text-muted-foreground">
                  نتیجه‌ای یافت نشد
                </p>
              </div>
            ) : null}
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
};

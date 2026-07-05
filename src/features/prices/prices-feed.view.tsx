"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { parseAsInteger, parseAsString, useQueryState } from "nuqs";
import { Search } from "lucide-react";

import { PriceCard } from "@/features/prices/components/price-card.view";
import { PriceCategoryChips } from "@/features/prices/components/price-category-chips.view";
import { PriceListMeta } from "@/features/prices/components/price-list-meta.view";
import { PriceMarketChips } from "@/features/prices/components/price-market-chips.view";
import { PriceMarketSheet } from "@/features/prices/components/price-market-sheet.view";
import { PricePageHeader } from "@/features/prices/components/price-page-header.view";
import { PriceSearchBar } from "@/features/prices/components/price-search-bar.view";
import { PriceCardSkeleton, PricesFeedShimmer } from "@/features/prices/components/prices-feed-shimmer.view";
import { useMarketPriceHubItems } from "@/features/prices/api/use-market-price-hub-items.api";
import { useMarketPriceHubs } from "@/features/prices/api/use-market-price-hubs.api";
import {
  formatPriceDate,
  getPriceValidityLabel,
  isPriceListExpired,
  isPriceListExpiringSoon,
} from "@/features/prices/api/market-price.utils";

export const PricesFeedView = () => {
  const [hubParam, setHubParam] = useQueryState("hub", parseAsInteger);
  const [searchParam, setSearchParam] = useQueryState("q", parseAsString.withDefault(""));
  const [searchInput, setSearchInput] = useState(searchParam);
  const [categoryId, setCategoryId] = useState<number | null>(null);
  const [marketSheetOpen, setMarketSheetOpen] = useState(false);

  const { data: hubs = [], isLoading: hubsLoading } = useMarketPriceHubs();

  const selectedHubId = useMemo(() => {
    if (hubParam && hubs.some((hub) => hub.id === hubParam)) {
      return hubParam;
    }

    return hubs[0]?.id ?? null;
  }, [hubParam, hubs]);

  useEffect(() => {
    if (selectedHubId != null && selectedHubId !== hubParam) {
      void setHubParam(selectedHubId);
    }
  }, [hubParam, selectedHubId, setHubParam]);

  useEffect(() => {
    setSearchInput(searchParam);
  }, [searchParam]);

  useEffect(() => {
    setCategoryId(null);
  }, [selectedHubId]);

  const {
    data: feed,
    isLoading: itemsLoading,
    isFetching: itemsFetching,
    isError,
  } = useMarketPriceHubItems({
    hubId: selectedHubId,
    search: searchParam || undefined,
  });

  const handleHubSelect = useCallback(
    (hubId: number) => {
      void setHubParam(hubId);
    },
    [setHubParam],
  );

  const handleSearchSubmit = useCallback(() => {
    void setSearchParam(searchInput.trim() || null);
  }, [searchInput, setSearchParam]);

  const handleSearchClear = useCallback(() => {
    setSearchInput("");
    void setSearchParam(null);
  }, [setSearchParam]);

  const feedMatchesHub = feed?.hub.id === selectedHubId;
  const isInitialLoading = hubsLoading || (itemsLoading && !feedMatchesHub);
  const showListSkeleton = isInitialLoading || (itemsFetching && !feedMatchesHub);

  const activeFeed = feedMatchesHub ? feed : undefined;
  const visibleItems = useMemo(() => {
    const items = activeFeed?.items ?? [];

    if (categoryId == null) return items;

    return items.filter((item) => item.parentCommodityId === categoryId);
  }, [activeFeed?.items, categoryId]);

  const selectedHub = activeFeed?.hub ?? hubs.find((hub) => hub.id === selectedHubId) ?? null;
  const isExpired = isPriceListExpired(selectedHub?.publishDeadline ?? null);
  const expiringSoon = isPriceListExpiringSoon(selectedHub?.publishDeadline ?? null);
  const lastUpdateLabel = activeFeed?.items[0]?.effectiveDate
    ? formatPriceDate(activeFeed.items[0].effectiveDate)
    : null;

  if (isInitialLoading) {
    return <PricesFeedShimmer />;
  }

  return (
    <div className="mx-auto min-h-screen max-w-md overflow-x-hidden bg-[#f8f9fa] pb-20">
      <PricePageHeader />

      <PriceSearchBar
        marketLabel={selectedHub?.name}
        canPickMarket={hubs.length > 1}
        marketsLoading={hubsLoading}
        onMarketClick={() => setMarketSheetOpen(true)}
        value={searchInput}
        onChange={setSearchInput}
        onSubmit={handleSearchSubmit}
        onClear={handleSearchClear}
      />

      <PriceMarketChips
        hubs={hubs}
        selectedHubId={selectedHubId}
        onSelect={handleHubSelect}
        loading={hubsLoading}
      />

      <PriceMarketSheet
        hubs={hubs}
        selectedHubId={selectedHubId}
        open={marketSheetOpen}
        onOpenChange={setMarketSheetOpen}
        onSelect={handleHubSelect}
      />

      <PriceListMeta
        marketLabel={selectedHub?.name ?? "—"}
        lastUpdateLabel={lastUpdateLabel}
        validityLabel={getPriceValidityLabel(selectedHub?.publishDeadline ?? null)}
        loading={showListSkeleton}
        isExpired={isExpired}
        expiringSoon={expiringSoon}
      />

      <PriceCategoryChips
        categories={activeFeed?.categories ?? []}
        selectedCategoryId={categoryId}
        onSelect={setCategoryId}
      />

      {searchParam ? (
        <p className="px-4 pb-2 text-xs text-gray-600">
          نتایج برای «<span className="font-semibold text-gray-900">{searchParam}</span>»
        </p>
      ) : null}

      <section className="space-y-3 px-4 pb-4">
        {isError ? (
          <div className="rounded-2xl border border-red-100 bg-red-50 px-4 py-10 text-center text-sm text-red-700">
            خطا در بارگذاری قیمت‌ها
          </div>
        ) : showListSkeleton ? (
          Array.from({ length: 6 }).map((_, index) => <PriceCardSkeleton key={index} />)
        ) : visibleItems.length === 0 ? (
          <div className="flex flex-col items-center justify-center px-4 py-16 text-center">
            <Search className="mb-4 text-gray-300" size={56} />
            <p className="text-sm text-gray-500">
              {searchParam || categoryId != null
                ? "با فیلترهای انتخابی شما نتیجه‌ای یافت نشد."
                : "در حال حاضر قیمتی برای نمایش وجود ندارد."}
            </p>
          </div>
        ) : (
          visibleItems.map((item) => (
            <div key={item.id} className={isExpired ? "opacity-75" : undefined}>
              <PriceCard item={item} isExpired={isExpired} />
            </div>
          ))
        )}
      </section>
    </div>
  );
};

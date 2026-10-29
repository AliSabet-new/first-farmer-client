"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ChevronUp } from "lucide-react";
import {
  parseAsBoolean,
  parseAsInteger,
  parseAsString,
  parseAsStringEnum,
  useQueryState,
} from "nuqs";

import { Z_INDEX } from "@/constants";
import { formatCurrency } from "@/lib/format-currency";
import { cn } from "@/lib/utils";
import { ADS_LIST_SCROLL } from "@/lib/list-scroll-session";
import {
  useListScrollOnFilterChange,
  useListScrollRestore,
} from "@/lib/list-scroll-session/use-list-scroll-restore";
import {
  AdListShimmer,
  AdsLoadMoreShimmer,
} from "@/features/ads/components/ads-shimmer";
import {
  AdsListRestoreOverlay,
  AdsListRestoreShell,
} from "@/features/ads/components/ads-list-restore";
import { AdListCard } from "@/features/ads/components/ad-list-card/ad-list-card.view";
import { AdsActiveFilters } from "@/features/ads/components/ads-active-filters";
import { AdsListingTypeGrid } from "@/features/ads/components/ads-listing-type-grid";
import type { ListingType } from "@/features/ads/api/ad-detail.types";
import { getAdsListingTypeStyle } from "@/features/ads/utils/ads-listing-type.utils";
import { AdsEmptyState } from "@/features/ads/components/ads-empty-state";
import { AdsPageFilterBar } from "@/features/ads/components/ads-page-filter-bar";
import { AdsFilterDrawer } from "@/features/ads/components/ads-filter-drawer";
import { AdsLocationSheet } from "@/features/ads/components/ads-location-sheet";
import { AdsSearchBar } from "@/features/ads/components/ads-search-bar";
import { AdsSpecialSalesStrip } from "@/features/ads/components/ads-special-sales-strip";
import { CompareHandoffStrip } from "@/features/compare/components/compare-handoff-strip.view";
import { useClassifiedCategories } from "@/features/ads/api/use-classified-categories.api";
import { useClassifiedFeed } from "@/features/ads/api/use-classified-feed.api";
import { useCities, useProvinces } from "@/features/ads/api/use-locations.api";
import { usePinnedFilterBar } from "@/features/ads/hooks/use-pinned-filter-bar";
import type { ClassifiedFeedFilters } from "@/features/ads/api/classified-feed.types";
import { LISTING_TYPE_FILTER_VALUES } from "@/features/ads/listing-type.constants";

export const AdsFeed = () => {
  const [searchParam, setSearchParam] = useQueryState(
    "search",
    parseAsString.withDefault(""),
  );
  const [fromCompare] = useQueryState("from", parseAsString.withDefault(""));
  const [insightsFlag] = useQueryState("insights", parseAsString.withDefault(""));
  const showHandoffStrip =
    Boolean(searchParam.trim()) &&
    (fromCompare === "compare" || insightsFlag === "1");
  const [categoryId, setCategoryId] = useQueryState("category", parseAsInteger);
  const [listingType, setListingType] = useQueryState(
    "type",
    parseAsStringEnum([...LISTING_TYPE_FILTER_VALUES]),
  );
  const [provinceId, setProvinceId] = useQueryState("province", parseAsInteger);
  const [cityId, setCityId] = useQueryState("city", parseAsInteger);
  const [quickSale, setQuickSale] = useQueryState(
    "quick",
    parseAsBoolean.withDefault(false),
  );
  const [publishedWithin, setPublishedWithin] = useQueryState(
    "when",
    parseAsStringEnum(["today", "yesterday", "older"]),
  );
  const [priceMinParam, setPriceMinParam] = useQueryState(
    "priceMin",
    parseAsInteger,
  );
  const [priceMaxParam, setPriceMaxParam] = useQueryState(
    "priceMax",
    parseAsInteger,
  );

  const [searchInput, setSearchInput] = useState(searchParam);
  const [prevSearchParam, setPrevSearchParam] = useState(searchParam);
  if (searchParam !== prevSearchParam) {
    setPrevSearchParam(searchParam);
    setSearchInput(searchParam);
  }
  const [locationOpen, setLocationOpen] = useState(false);
  const [filterOpen, setFilterOpen] = useState(false);
  const [draftProvinceId, setDraftProvinceId] = useState<number | null>(
    provinceId,
  );
  const [draftCityId, setDraftCityId] = useState<number | null>(cityId);
  const [draftPriceMin, setDraftPriceMin] = useState(
    priceMinParam?.toString() ?? "",
  );
  const [draftPriceMax, setDraftPriceMax] = useState(
    priceMaxParam?.toString() ?? "",
  );
  const [draftPublishedWithin, setDraftPublishedWithin] =
    useState(publishedWithin);
  const [draftCategoryId, setDraftCategoryId] = useState<number | null>(
    categoryId,
  );
  const [showScrollTop, setShowScrollTop] = useState(false);
  const [listingTypeTransition, setListingTypeTransition] = useState<{
    target: ListingType | null;
  } | null>(null);

  const searchBarRef = useRef<HTMLDivElement>(null);
  const loadMoreRef = useRef<HTMLDivElement>(null);
  const [searchBarHeight, setSearchBarHeight] = useState(0);
  const {
    filterBarRef,
    sentinelRef,
    filterBarHeight,
    isPinned: isFilterPinned,
    pinnedTop,
  } = usePinnedFilterBar(searchBarHeight);

  const { data: categories = [] } = useClassifiedCategories();
  const { data: provinces = [], isLoading: provincesLoading } = useProvinces();
  const { data: cities = [], isLoading: citiesLoading } =
    useCities(draftProvinceId);
  const { data: selectedCities = [] } = useCities(provinceId);

  useEffect(() => {
    const element = searchBarRef.current;
    if (!element) return;

    const measure = () => setSearchBarHeight(element.offsetHeight);
    measure();

    const observer = new ResizeObserver(measure);
    observer.observe(element);
    window.addEventListener("resize", measure);

    return () => {
      observer.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, []);

  useEffect(() => {
    const onScroll = () => {
      const scrollY = window.scrollY;
      setShowScrollTop(scrollY > window.innerHeight * 1.2);
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const filters = useMemo<ClassifiedFeedFilters>(
    () => ({
      search: searchParam || undefined,
      categoryId,
      listingType: listingType as ListingType | null,
      provinceId,
      cityId,
      publishedWithin,
      promotion: quickSale ? "quick_sale" : null,
      priceMin: priceMinParam,
      priceMax: priceMaxParam,
    }),
    [
      searchParam,
      categoryId,
      listingType,
      provinceId,
      cityId,
      publishedWithin,
      quickSale,
      priceMinParam,
      priceMaxParam,
    ],
  );

  const {
    items,
    isInitialLoading,
    isEmpty,
    canLoadMore,
    fetchNextPage,
    isFetchingNextPage,
    isFetching,
    currentPage,
    hasNextPage,
  } = useClassifiedFeed(filters);

  const hasClientPriceFilter =
    filters.priceMin != null || filters.priceMax != null;

  const adsListFilterKey = useMemo(
    () =>
      [
        searchParam,
        categoryId ?? "",
        listingType ?? "",
        filters.priceMin ?? "",
        filters.priceMax ?? "",
        publishedWithin ?? "",
        provinceId ?? "",
        cityId ?? "",
        String(quickSale),
      ].join("|"),
    [
      searchParam,
      categoryId,
      listingType,
      filters.priceMin,
      filters.priceMax,
      publishedWithin,
      provinceId,
      cityId,
      quickSale,
    ],
  );

  const { isRestoring: isRestoringListScroll } = useListScrollRestore(
    ADS_LIST_SCROLL,
    {
      listLength: items.length,
      currentPage,
      hasNextPage,
      fetchNextPage,
      isFetchingNextPage,
      isListLoading:
        isInitialLoading ||
        ((isFetchingNextPage || isInitialLoading) && items.length === 0),
      paginationEnabled: !quickSale && !hasClientPriceFilter,
      filterKey: adsListFilterKey,
    },
  );

  useListScrollOnFilterChange(ADS_LIST_SCROLL, adsListFilterKey);

  const listingTypeUrlPending = Boolean(
    listingTypeTransition &&
      listingType !== listingTypeTransition.target,
  );

  useEffect(() => {
    if (!listingTypeTransition) return;
    if (listingType !== listingTypeTransition.target) return;
    if (!isFetching) {
      setListingTypeTransition(null);
    }
  }, [listingTypeTransition, listingType, isFetching]);

  const clearListingTypeFilter = useCallback(() => {
    setListingTypeTransition(null);
    setListingType(null);
  }, [setListingType]);

  const handleListingTypeSelect = (type: ListingType | null) => {
    if (type === listingType) return;

    setListingTypeTransition({ target: type });
    setListingType(type);
    if (type) setCategoryId(null);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const isWaitingForListData =
    isInitialLoading ||
    listingTypeUrlPending ||
    (isRestoringListScroll && items.length === 0);
  const isPositioningScroll = isRestoringListScroll && items.length > 0;
  const showRestoreOverlay =
    isRestoringListScroll && (isWaitingForListData || isPositioningScroll);

  useEffect(() => {
    const node = loadMoreRef.current;
    if (!node || !canLoadMore || isRestoringListScroll) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          fetchNextPage();
        }
      },
      { rootMargin: "400px 0px" },
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [canLoadMore, fetchNextPage, items.length, isRestoringListScroll]);

  const selectedLocationLabel = useMemo(() => {
    if (cityId && provinceId) {
      const cityName = selectedCities.find((city) => city.id === cityId)?.name;
      if (cityName) return cityName;
    }
    if (provinceId) {
      const provinceName = provinces.find(
        (province) => province.id === provinceId,
      )?.name;
      if (provinceName) return provinceName;
    }
    return null;
  }, [cityId, provinceId, provinces, selectedCities]);

  const searchLocationLabel = selectedLocationLabel ?? "همه ایران";
  const filterLocationLabel = selectedLocationLabel;

  const drawerFilterCount = useMemo(() => {
    let count = 0;
    if (categoryId) count++;
    if (priceMinParam != null || priceMaxParam != null) count++;
    if (publishedWithin) count++;
    if (quickSale) count++;
    return count;
  }, [categoryId, priceMinParam, priceMaxParam, publishedWithin, quickSale]);

  const hasListFilters = Boolean(
    searchParam ||
    categoryId ||
    listingType ||
    provinceId ||
    cityId ||
    quickSale ||
    publishedWithin ||
    priceMinParam != null ||
    priceMaxParam != null,
  );

  /** Excludes quick-sale — used to gate the فوری pill like avalkeshavarz-4. */
  const hasSearchOrListFilters = Boolean(
    searchParam ||
    categoryId ||
    listingType ||
    provinceId ||
    cityId ||
    publishedWithin ||
    priceMinParam != null ||
    priceMaxParam != null,
  );

  const showSpecialSales = !searchParam && !quickSale;
  const showQuickSalePill =
    !hasSearchOrListFilters && (showScrollTop || quickSale);

  const filterChips = useMemo(() => {
    const chips: Array<{ id: string; label: string; onRemove: () => void }> =
      [];

    if (searchParam.trim()) {
      chips.push({
        id: "search",
        label: `«${searchParam.trim()}»`,
        onRemove: () => {
          setSearchParam(null);
          setSearchInput("");
        },
      });
    }

    if (listingType) {
      chips.push({
        id: "listingType",
        label: getAdsListingTypeStyle(listingType).label,
        onRemove: clearListingTypeFilter,
      });
    }

    if (categoryId) {
      const category = categories.find((item) => item.id === categoryId);
      if (category) {
        chips.push({
          id: "category",
          label: category.name,
          onRemove: () => setCategoryId(null),
        });
      }
    }

    if (priceMinParam != null || priceMaxParam != null) {
      chips.push({
        id: "price",
        label: `قیمت: ${formatCurrency(priceMinParam ?? 0)} – ${priceMaxParam != null ? formatCurrency(priceMaxParam) : "∞"}`,
        onRemove: () => {
          setPriceMinParam(null);
          setPriceMaxParam(null);
        },
      });
    }

    if (publishedWithin) {
      const labels = {
        today: "امروز",
        yesterday: "دیروز",
        older: "قدیمی‌تر",
      } as const;
      chips.push({
        id: "when",
        label: labels[publishedWithin],
        onRemove: () => setPublishedWithin(null),
      });
    }

    if (provinceId) {
      const province = provinces.find((item) => item.id === provinceId);
      if (province) {
        chips.push({
          id: "province",
          label: province.name,
          onRemove: () => {
            setProvinceId(null);
            setCityId(null);
          },
        });
      }
    }

    if (cityId) {
      const city = selectedCities.find((item) => item.id === cityId);
      if (city) {
        chips.push({
          id: "city",
          label: city.name,
          onRemove: () => setCityId(null),
        });
      }
    }

    if (quickSale) {
      chips.push({
        id: "quick",
        label: "فوری",
        onRemove: () => setQuickSale(false),
      });
    }

    return chips;
  }, [
    searchParam,
    categoryId,
    listingType,
    categories,
    priceMinParam,
    priceMaxParam,
    publishedWithin,
    provinceId,
    provinces,
    cityId,
    selectedCities,
    quickSale,
    setSearchParam,
    setCategoryId,
    clearListingTypeFilter,
    setPriceMinParam,
    setPriceMaxParam,
    setPublishedWithin,
    setProvinceId,
    setCityId,
    setQuickSale,
  ]);

  const clearAllFilters = () => {
    setListingTypeTransition(null);
    setSearchParam(null);
    setSearchInput("");
    setCategoryId(null);
    clearListingTypeFilter();
    setProvinceId(null);
    setCityId(null);
    setQuickSale(false);
    setPublishedWithin(null);
    setPriceMinParam(null);
    setPriceMaxParam(null);
  };

  const applyDrawerFilters = () => {
    setListingTypeTransition(null);
    setCategoryId(draftCategoryId);
    if (draftCategoryId) {
      setListingTypeTransition(null);
      setListingType(null);
    }
    setPriceMinParam(draftPriceMin ? Number(draftPriceMin) : null);
    setPriceMaxParam(draftPriceMax ? Number(draftPriceMax) : null);
    setPublishedWithin(draftPublishedWithin);
    setFilterOpen(false);
  };

  const clearDrawerDraft = () => {
    setListingTypeTransition(null);
    setDraftCategoryId(null);
    setDraftPriceMin("");
    setDraftPriceMax("");
    setDraftPublishedWithin(null);
    setCategoryId(null);
    setQuickSale(false);
    setPriceMinParam(null);
    setPriceMaxParam(null);
    setPublishedWithin(null);
    setFilterOpen(false);
  };

  const openFilterDrawer = () => {
    setLocationOpen(false);
    setDraftCategoryId(categoryId);
    setDraftPriceMin(priceMinParam?.toString() ?? "");
    setDraftPriceMax(priceMaxParam?.toString() ?? "");
    setDraftPublishedWithin(publishedWithin);
    setFilterOpen(true);
  };

  return (
    <div className="relative min-h-screen bg-gray-50 pb-24">
      <AdsListRestoreOverlay
        visible={showRestoreOverlay}
        showSpecialSales={showSpecialSales}
      />

      <div
        ref={searchBarRef}
        className="fixed inset-x-0 top-0 mx-auto w-full max-w-md bg-white px-3 pb-2 pt-2 shadow-sm"
        style={{ zIndex: Z_INDEX.appHeader }}
      >
        <AdsSearchBar
          value={searchInput}
          locationLabel={searchLocationLabel}
          onChange={setSearchInput}
          onSubmit={() => setSearchParam(searchInput.trim() || null)}
          onClear={() => {
            setSearchInput("");
            setSearchParam(null);
          }}
          onLocationClick={() => {
            setFilterOpen(false);
            setDraftProvinceId(provinceId);
            setDraftCityId(cityId);
            setLocationOpen(true);
          }}
        />
      </div>

      <div
        className="mx-auto w-full max-w-md"
        style={{ paddingTop: searchBarHeight > 0 ? searchBarHeight : 56 }}
      >
        {showSpecialSales ? <AdsSpecialSalesStrip /> : null}

        {showHandoffStrip ? (
          <div className="px-3 pt-3">
            <CompareHandoffStrip q={searchParam} lane="ads" enabled />
          </div>
        ) : null}

        <AdsListingTypeGrid
          selectedListingType={listingType}
          onListingTypeSelect={handleListingTypeSelect}
          onShowMore={openFilterDrawer}
          disabled={listingTypeUrlPending}
        />

        <div ref={sentinelRef} className="h-px w-full" aria-hidden />

        {isFilterPinned ? (
          <div style={{ height: filterBarHeight }} aria-hidden />
        ) : null}

        <div
          ref={filterBarRef}
          className={cn(
            "z-40 w-full border-t border-gray-100 bg-gray-50/95 shadow-sm backdrop-blur-sm",
            isFilterPinned && "fixed inset-x-0 mx-auto max-w-md",
          )}
          style={{
            top: isFilterPinned ? pinnedTop : undefined,
            zIndex: Z_INDEX.appHeader - 1,
          }}
        >
          <AdsPageFilterBar
            locationLabel={filterLocationLabel}
            onLocationClick={() => {
              setFilterOpen(false);
              setDraftProvinceId(provinceId);
              setDraftCityId(cityId);
              setLocationOpen(true);
            }}
            onOpenFilters={openFilterDrawer}
            activeFilterCount={drawerFilterCount}
            quickSaleActive={quickSale}
            onQuickSaleToggle={() => setQuickSale(!quickSale)}
            showQuickSale={showQuickSalePill}
          />

          <AdsActiveFilters chips={filterChips} onClearAll={clearAllFilters} />
        </div>

        {isWaitingForListData && !showRestoreOverlay ? (
          <AdListShimmer count={8} className="mt-4 px-3" />
        ) : quickSale && isEmpty && !isRestoringListScroll ? (
          <AdsEmptyState
            variant="quick-sale"
            onClearQuickSale={() => setQuickSale(false)}
          />
        ) : isEmpty && !isRestoringListScroll ? (
          <AdsEmptyState variant={hasListFilters ? "no-results" : "empty"} />
        ) : !isWaitingForListData ? (
          <AdsListRestoreShell isRestoring={isPositioningScroll}>
            <div className="mt-4 space-y-2 px-3">
              {items.map((item, index) => (
                <AdListCard key={item.id} item={item} priority={index < 2} />
              ))}
            </div>

            {canLoadMore && (
              <div
                ref={loadMoreRef}
                className="h-px w-full opacity-0"
                aria-hidden
              />
            )}

            {isFetchingNextPage && <AdsLoadMoreShimmer />}

            {!canLoadMore && items.length > 0 && (
              <p className="py-8 text-center text-sm text-gray-500">
                همه آگهی‌ها نمایش داده شد
              </p>
            )}
          </AdsListRestoreShell>
        ) : null}
      </div>

      <AdsLocationSheet
        open={locationOpen}
        onOpenChange={(open) => {
          setLocationOpen(open);
          if (open) setFilterOpen(false);
        }}
        provinces={provinces}
        cities={cities}
        provinceId={draftProvinceId}
        cityId={draftCityId}
        onProvinceChange={setDraftProvinceId}
        onCityChange={setDraftCityId}
        onConfirm={() => {
          setProvinceId(draftProvinceId);
          setCityId(draftCityId);
          setLocationOpen(false);
        }}
        citiesLoading={citiesLoading}
        provincesLoading={provincesLoading}
      />

      <AdsFilterDrawer
        open={filterOpen}
        onOpenChange={(open) => {
          setFilterOpen(open);
          if (open) {
            setLocationOpen(false);
            setDraftCategoryId(categoryId);
            setDraftPriceMin(priceMinParam?.toString() ?? "");
            setDraftPriceMax(priceMaxParam?.toString() ?? "");
            setDraftPublishedWithin(publishedWithin);
          }
        }}
        categories={categories}
        categoryId={draftCategoryId}
        onCategoryChange={setDraftCategoryId}
        priceMin={draftPriceMin}
        priceMax={draftPriceMax}
        onPriceMinChange={setDraftPriceMin}
        onPriceMaxChange={setDraftPriceMax}
        publishedWithin={draftPublishedWithin}
        onPublishedWithinChange={setDraftPublishedWithin}
        quickSaleActive={quickSale}
        onQuickSaleToggle={() => setQuickSale(!quickSale)}
        onApply={applyDrawerFilters}
        onClear={clearDrawerDraft}
      />

      {showScrollTop && (
        <div
          className="pointer-events-none fixed inset-x-0 bottom-20 w-full"
          style={{ zIndex: Z_INDEX.mobileTabBarFab }}
        >
          <div
            className={cn("mx-auto flex w-full max-w-md justify-end px-4")}
            dir="ltr"
          >
            <button
              type="button"
              onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
              className="pointer-events-auto flex h-11 w-11 items-center justify-center rounded-full bg-emerald-500 text-white shadow-lg transition hover:bg-emerald-600"
              aria-label="برگشت به بالا"
            >
              <ChevronUp size={22} />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

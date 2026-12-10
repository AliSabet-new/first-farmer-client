"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { ChevronUp } from "lucide-react";
import {
  createParser,
  parseAsBoolean,
  parseAsInteger,
  parseAsString,
  parseAsStringEnum,
  useQueryState,
} from "nuqs";

import { Z_INDEX } from "@/constants";
import { formatCurrency } from "@/lib/format-currency";
import { cn } from "@/lib/utils";
import { PRODUCTS_LIST_SCROLL } from "@/lib/list-scroll-session";
import { useListScrollOnFilterChange, useListScrollRestore } from "@/lib/list-scroll-session/use-list-scroll-restore";
import { AdsActiveFilters } from "@/features/ads/components/ads-active-filters";
import { AdsPageFilterBar } from "@/features/ads/components/ads-page-filter-bar";
import { AdsLocationSheet } from "@/features/ads/components/ads-location-sheet";
import { useClassifiedCategories } from "@/features/ads/api/use-classified-categories.api";
import { useCities, useProvinces } from "@/features/ads/api/use-locations.api";
import { usePinnedFilterBar } from "@/features/ads/hooks/use-pinned-filter-bar";
import { ProductGridCard } from "@/features/products/components/product-grid-card";
import { ProductsEmptyState } from "@/features/products/components/products-empty-state";
import { ProductsFilterDrawer } from "@/features/products/components/products-filter-drawer";
import { ProductsListRestoreOverlay, ProductsListRestoreShell } from "@/features/products/components/products-list-restore";
import { ProductsSearchBar } from "@/features/products/components/products-search-bar";
import { ProductsSpecialSalesStrip } from "@/features/products/components/products-special-sales-strip";
import { ProductsFeedShimmer, ProductsLoadMoreShimmer } from "@/features/products/components/products-shimmer";
import { useProductFeed } from "@/features/products/api/use-product-feed.api";
import type { ProductFeedFilters } from "@/features/products/api/product-feed.types";

/** Accepts `true` / `1` from the map CTA; clears cleanly from the URL. */
const onMapParser = createParser({
  parse: (value) => {
    const normalized = value.trim().toLowerCase();
    if (normalized === "true" || normalized === "1") return true;
    if (normalized === "false" || normalized === "0") return false;
    return null;
  },
  serialize: (value) => (value ? "true" : "false"),
  eq: (a, b) => a === b,
})
  .withDefault(false)
  .withOptions({ clearOnDefault: true });

export const ProductsFeed = () => {
  const [searchParam, setSearchParam] = useQueryState("search", parseAsString.withDefault(""));
  const [categoryId, setCategoryId] = useQueryState("category", parseAsInteger);
  const [provinceId, setProvinceId] = useQueryState("province", parseAsInteger);
  const [cityId, setCityId] = useQueryState("city", parseAsInteger);
  const [quickSale, setQuickSale] = useQueryState("quick", parseAsBoolean.withDefault(false));
  const [publishedWithin, setPublishedWithin] = useQueryState(
    "when",
    parseAsStringEnum(["today", "yesterday", "older"]),
  );
  const [priceMinParam, setPriceMinParam] = useQueryState("priceMin", parseAsInteger);
  const [priceMaxParam, setPriceMaxParam] = useQueryState("priceMax", parseAsInteger);
  const [onMap, setOnMap] = useQueryState("onMap", onMapParser);

  const [searchInput, setSearchInput] = useState(searchParam);
  const [locationOpen, setLocationOpen] = useState(false);
  const [filterOpen, setFilterOpen] = useState(false);
  const [draftProvinceId, setDraftProvinceId] = useState<number | null>(provinceId);
  const [draftCityId, setDraftCityId] = useState<number | null>(cityId);
  const [draftCategoryId, setDraftCategoryId] = useState<number | null>(categoryId);
  const [draftPriceMin, setDraftPriceMin] = useState(priceMinParam?.toString() ?? "");
  const [draftPriceMax, setDraftPriceMax] = useState(priceMaxParam?.toString() ?? "");
  const [draftPublishedWithin, setDraftPublishedWithin] = useState(publishedWithin);
  const [showScrollTop, setShowScrollTop] = useState(false);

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

  const { data: categoriesData } = useClassifiedCategories("OWNER_PRODUCT");
  const categories = Array.isArray(categoriesData) ? categoriesData : [];
  const { data: provinces = [], isLoading: provincesLoading } = useProvinces();
  const { data: cities = [], isLoading: citiesLoading } = useCities(draftProvinceId);
  const { data: selectedCities = [] } = useCities(provinceId);

  useEffect(() => {
    setSearchInput(searchParam);
  }, [searchParam]);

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
      setShowScrollTop(window.scrollY > window.innerHeight * 1.2);
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const filters = useMemo<ProductFeedFilters>(
    () => ({
      search: searchParam || undefined,
      categoryId,
      provinceId,
      cityId,
      publishedWithin,
      promotion: quickSale ? "quick_sale" : null,
      priceMin: priceMinParam,
      priceMax: priceMaxParam,
      hasLocation: onMap || undefined,
    }),
    [searchParam, categoryId, provinceId, cityId, publishedWithin, quickSale, priceMinParam, priceMaxParam, onMap],
  );

  const { items, isInitialLoading, isEmpty, canLoadMore, fetchNextPage, isFetchingNextPage, currentPage, hasNextPage } =
    useProductFeed(filters);

  const hasClientPriceFilter = filters.priceMin != null || filters.priceMax != null;

  const productsListFilterKey = useMemo(
    () =>
      [
        searchParam,
        categoryId ?? "",
        filters.priceMin ?? "",
        filters.priceMax ?? "",
        publishedWithin ?? "",
        provinceId ?? "",
        cityId ?? "",
        String(quickSale),
        String(onMap),
      ].join("|"),
    [searchParam, categoryId, filters.priceMin, filters.priceMax, publishedWithin, provinceId, cityId, quickSale, onMap],
  );

  const { isRestoring: isRestoringListScroll } = useListScrollRestore(PRODUCTS_LIST_SCROLL, {
    listLength: items.length,
    currentPage,
    hasNextPage,
    fetchNextPage,
    isFetchingNextPage,
    isListLoading: isInitialLoading || ((isFetchingNextPage || isInitialLoading) && items.length === 0),
    paginationEnabled: !quickSale && !hasClientPriceFilter,
    filterKey: productsListFilterKey,
  });

  useListScrollOnFilterChange(PRODUCTS_LIST_SCROLL, productsListFilterKey);

  const isWaitingForListData = isInitialLoading || (isRestoringListScroll && items.length === 0);
  const isPositioningScroll = isRestoringListScroll && items.length > 0;
  const showRestoreOverlay = isRestoringListScroll && (isWaitingForListData || isPositioningScroll);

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

  const locationLabel = useMemo(() => {
    if (cityId && provinceId) {
      const cityName = selectedCities.find((city) => city.id === cityId)?.name;
      if (cityName) return cityName;
    }
    if (provinceId) {
      const provinceName = provinces.find((province) => province.id === provinceId)?.name;
      if (provinceName) return provinceName;
    }
    return "همه ایران";
  }, [cityId, provinceId, provinces, selectedCities]);

  const drawerFilterCount = useMemo(() => {
    let count = 0;
    if (categoryId) count++;
    if (priceMinParam != null || priceMaxParam != null) count++;
    if (publishedWithin) count++;
    if (quickSale) count++;
    if (onMap) count++;
    return count;
  }, [categoryId, priceMinParam, priceMaxParam, publishedWithin, quickSale, onMap]);

  const hasListFilters = Boolean(
    searchParam ||
      categoryId ||
      provinceId ||
      cityId ||
      quickSale ||
      publishedWithin ||
      onMap ||
      priceMinParam != null ||
      priceMaxParam != null,
  );

  /** Excludes quick-sale — used to gate the فوری pill like avalkeshavarz-4. */
  const hasSearchOrListFilters = Boolean(
    searchParam ||
      categoryId ||
      provinceId ||
      cityId ||
      publishedWithin ||
      onMap ||
      priceMinParam != null ||
      priceMaxParam != null,
  );

  const showSpecialSales = !searchParam && !quickSale && !onMap;
  const showQuickSalePill = !hasSearchOrListFilters && (showScrollTop || quickSale);

  const filterChips = useMemo(() => {
    const chips: Array<{ id: string; label: string; onRemove: () => void }> = [];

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
      const labels = { today: "امروز", yesterday: "دیروز", older: "قدیمی‌تر" } as const;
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

    if (onMap) {
      chips.push({
        id: "onMap",
        label: "روی نقشه",
        onRemove: () => {
          void setOnMap(null);
        },
      });
    }

    return chips;
  }, [
    searchParam,
    categoryId,
    categories,
    priceMinParam,
    priceMaxParam,
    publishedWithin,
    provinceId,
    provinces,
    cityId,
    selectedCities,
    quickSale,
    onMap,
    setSearchParam,
    setCategoryId,
    setPriceMinParam,
    setPriceMaxParam,
    setPublishedWithin,
    setProvinceId,
    setCityId,
    setQuickSale,
    setOnMap,
  ]);

  const clearAllFilters = () => {
    setSearchParam(null);
    setSearchInput("");
    setCategoryId(null);
    setProvinceId(null);
    setCityId(null);
    setQuickSale(false);
    setPublishedWithin(null);
    setPriceMinParam(null);
    setPriceMaxParam(null);
    void setOnMap(null);
  };

  const applyDrawerFilters = () => {
    setCategoryId(draftCategoryId);
    setPriceMinParam(draftPriceMin ? Number(draftPriceMin) : null);
    setPriceMaxParam(draftPriceMax ? Number(draftPriceMax) : null);
    setPublishedWithin(draftPublishedWithin);
    setFilterOpen(false);
  };

  const clearDrawerDraft = () => {
    setDraftCategoryId(null);
    setDraftPriceMin("");
    setDraftPriceMax("");
    setDraftPublishedWithin(null);
    setCategoryId(null);
    setQuickSale(false);
    setPriceMinParam(null);
    setPriceMaxParam(null);
    setPublishedWithin(null);
    void setOnMap(null);
    setFilterOpen(false);
  };

  return (
    <div className="relative min-h-screen bg-slate-50/80 pb-24">
      <ProductsListRestoreOverlay visible={showRestoreOverlay} showSpecialSales={showSpecialSales} />

      <div
        ref={searchBarRef}
        className="fixed inset-x-0 top-0 mx-auto w-full max-w-md bg-white px-3 pb-2 pt-2 shadow-sm"
        style={{ zIndex: Z_INDEX.appHeader }}
      >
        <ProductsSearchBar
          value={searchInput}
          onChange={setSearchInput}
          onSubmit={() => setSearchParam(searchInput.trim() || null)}
          onClear={() => {
            setSearchInput("");
            setSearchParam(null);
          }}
          createHref="/products/new"
          createLabel="ثبت محصول"
          showLocation={false}
        />
      </div>

      <div
        className="mx-auto w-full max-w-md"
        style={{ paddingTop: searchBarHeight > 0 ? searchBarHeight : 56 }}
      >
        {showSpecialSales && <ProductsSpecialSalesStrip />}

        <div ref={sentinelRef} className="h-px w-full" aria-hidden />

        {isFilterPinned ? (
          <div style={{ height: filterBarHeight }} aria-hidden />
        ) : null}

        <div
          ref={filterBarRef}
          className={cn(
            "z-40 w-full border-t border-gray-100 bg-slate-50/95 shadow-sm backdrop-blur-sm",
            isFilterPinned && "fixed inset-x-0 mx-auto max-w-md",
          )}
          style={{
            top: isFilterPinned ? pinnedTop : undefined,
            zIndex: Z_INDEX.appHeader - 1,
          }}
        >
          <AdsPageFilterBar
            ariaLabel="فیلترهای محصول"
            locationLabel={locationLabel}
            onLocationClick={() => {
              setFilterOpen(false);
              setDraftProvinceId(provinceId);
              setDraftCityId(cityId);
              setLocationOpen(true);
            }}
            onOpenFilters={() => {
              setLocationOpen(false);
              setDraftCategoryId(categoryId);
              setDraftPriceMin(priceMinParam?.toString() ?? "");
              setDraftPriceMax(priceMaxParam?.toString() ?? "");
              setDraftPublishedWithin(publishedWithin);
              setFilterOpen(true);
            }}
            activeFilterCount={drawerFilterCount}
            quickSaleActive={quickSale}
            onQuickSaleToggle={() => setQuickSale(!quickSale)}
            showQuickSale={showQuickSalePill}
          />

          <AdsActiveFilters chips={filterChips} onClearAll={clearAllFilters} />
        </div>

        {isWaitingForListData && !showRestoreOverlay ? (
          <ProductsFeedShimmer showSearchBar={false} showSpecialSales={showSpecialSales} cardCount={8} />
        ) : quickSale && isEmpty && !isRestoringListScroll ? (
          <ProductsEmptyState variant="quick-sale" onClearQuickSale={() => setQuickSale(false)} />
        ) : isEmpty && !isRestoringListScroll ? (
          <ProductsEmptyState variant={hasListFilters ? "no-results" : "empty"} />
        ) : !isWaitingForListData ? (
          <ProductsListRestoreShell isRestoring={isPositioningScroll}>
            <div className="grid grid-cols-2 gap-2 px-3 py-3">
              {items.map((item) => (
                <ProductGridCard key={item.id} item={item} />
              ))}
            </div>

            {canLoadMore && <div ref={loadMoreRef} className="h-px w-full opacity-0" aria-hidden />}

            {isFetchingNextPage && <ProductsLoadMoreShimmer />}

            {!canLoadMore && items.length > 0 && (
              <p className="py-8 text-center text-sm text-gray-500">همه محصولات نمایش داده شد</p>
            )}
          </ProductsListRestoreShell>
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

      <ProductsFilterDrawer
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
        onMapActive={onMap}
        onOnMapToggle={() => {
          void setOnMap(onMap ? null : true);
        }}
        onApply={applyDrawerFilters}
        onClear={clearDrawerDraft}
      />

      {showScrollTop ? (
        <div
          className="pointer-events-none fixed inset-x-0 bottom-16 w-full"
          style={{ zIndex: Z_INDEX.mobileTabBarFab }}
        >
          <div className={cn("mx-auto flex w-full max-w-md justify-end px-4")} dir="ltr">
            <button
              type="button"
              onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
              className="pointer-events-auto flex h-11 w-11 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-lg transition hover:bg-primary/90"
              aria-label="برگشت به بالا"
            >
              <ChevronUp size={22} />
            </button>
          </div>
        </div>
      ) : null}
    </div>
  );
};

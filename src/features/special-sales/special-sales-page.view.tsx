"use client";

import { Suspense, useMemo, useState, Fragment, type ReactNode } from "react";
import Link from "next/link";
import {
  ChevronRight,
  Clock3,
  Heart,
  MapPin,
  Search,
} from "lucide-react";
import {
  parseAsBoolean,
  parseAsInteger,
  parseAsString,
  useQueryState,
} from "nuqs";

import { Image, ListingImage } from "@/components/app-image";
import { MobileTabBarWithSuspense } from "@/components/mobile-tab-bar";
import { useNavigateBack } from "@/hooks/use-navigate-back";
import { persianIncludes } from "@/lib/persian-search";
import { cn } from "@/lib/utils";
import { AdGridShimmer } from "@/features/ads/components/ads-shimmer";
import { useClassifiedCategories } from "@/features/ads/api/use-classified-categories.api";
import { useClassifiedSpecialSalesFeed } from "@/features/ads/api/use-classified-special-sales-feed.api";
import { filterByPriceRange } from "@/features/ads/api/classified-feed.utils";
import { ProductListShimmer } from "@/features/products/components/products-shimmer";
import { useProductSpecialSalesFeed } from "@/features/products/api/use-product-special-sales-feed.api";
import { filterProductsByPriceRange } from "@/features/products/api/product-feed.utils";
import { productListingDates } from "@/features/products/utils/product-listing-expiry";
import { productProcessStatusToneClass } from "@/features/products/utils/product-process-status-display";
import { SpecialSaleTimeRemaining } from "@/features/special-sales/components/special-sale-time-remaining.view";
import { SpecialSalesFilterSheet } from "@/features/special-sales/components/special-sales-filter-sheet.view";
import { useSavedItem } from "@/features/saved-items/api/use-saved-item.api";

import type { ClassifiedFeedItem } from "@/features/ads/api/classified-feed.types";
import type { ProductFeedItem } from "@/features/products/api/product-feed.types";
import type { SaveEntityType } from "@/features/saved-items/api/saved-items.types";

export type SpecialSalesTab = "products" | "ads";

const matchesSearch = (title: string, search: string) => {
  const query = search.trim();
  if (!query) return true;
  return persianIncludes(title, query);
};

const TABS: Array<{ id: SpecialSalesTab; label: string }> = [
  { id: "products", label: "محصولات" },
  { id: "ads", label: "آگهی‌ها" },
];

const CrossPromoBanner = ({
  href,
  src,
  alt,
  width,
  height,
}: {
  href: string;
  src: string;
  alt: string;
  width: number;
  height: number;
}) => (
  <Link
    href={href}
    className="mb-3 block w-full leading-none transition active:opacity-95"
  >
    <Image
      src={src}
      alt={alt}
      width={width}
      height={height}
      aboveFold
      sizes="(max-width: 448px) 100vw, 448px"
      className="h-auto w-full object-contain"
    />
  </Link>
);

const formatSpecialSaleLocation = (
  province?: string | null,
  city?: string | null,
) => [province, city].filter(Boolean).join("، ");

type SaveButtonProps = {
  entityType: SaveEntityType;
  entityId: number;
  detailPath: string;
};

const SpecialSaleSaveButton = ({
  entityType,
  entityId,
  detailPath,
}: SaveButtonProps) => {
  const { isSaved, isPending, toggle } = useSavedItem(
    entityType,
    entityId,
    detailPath,
  );

  return (
    <button
      type="button"
      onClick={(event) => {
        event.preventDefault();
        event.stopPropagation();
        toggle();
      }}
      disabled={isPending}
      className="flex size-9 items-center justify-center rounded-full bg-muted/70 text-muted-foreground shadow-sm transition hover:bg-muted disabled:opacity-60"
      aria-label={isSaved ? "حذف از ذخیره‌ها" : "ذخیره"}
    >
      <Heart
        size={16}
        className={
          isSaved ? "fill-rose-500 text-rose-500" : "text-muted-foreground"
        }
      />
    </button>
  );
};

const SpecialSaleCountdownChip = ({ until }: { until: string }) => (
  <div className="inline-flex max-w-full items-center gap-1 rounded-full bg-rose-50 px-2 py-0.5 text-[10px] font-medium text-rose-700 ring-1 ring-inset ring-rose-100">
    <Clock3 className="size-3 shrink-0 text-rose-500" strokeWidth={2.25} />
    <span className="shrink-0 text-rose-600/80">باقی‌مانده</span>
    <span className="h-2.5 w-px shrink-0 bg-rose-200" aria-hidden />
    <SpecialSaleTimeRemaining
      until={until}
      className="min-w-0 truncate text-[10px] font-bold tabular-nums text-rose-800"
    />
  </div>
);

type SpecialSaleProductCardProps = {
  item: ProductFeedItem;
};

const SpecialSaleProductCard = ({ item }: SpecialSaleProductCardProps) => {
  const hasDiscount =
    item.discountPercent != null && item.discountedPriceLabel != null;
  const locationLabel = formatSpecialSaleLocation(
    item.provinceName,
    item.cityName,
  );
  const weightMeta =
    item.weightLabel && item.weightUnit
      ? `${item.weightLabel} ${item.weightUnit}`
      : null;
  const metaParts = [
    weightMeta
      ? {
          key: "weight",
          node: <span className="text-emerald-600">{weightMeta}</span>,
        }
      : null,
    item.processStatusLabel
      ? {
          key: "process",
          node: (
            <span className={productProcessStatusToneClass(productListingDates(item))}>
              {item.processStatusLabel}
            </span>
          ),
        }
      : null,
  ].filter(Boolean) as Array<{ key: string; node: ReactNode }>;

  return (
    <Link
      href={`/products/${item.id}`}
      className="block overflow-hidden rounded-md border border-border/70 bg-card shadow-[0_8px_22px_rgba(0,0,0,0.07)]"
    >
      <div className="relative aspect-[1/0.76] w-full overflow-hidden bg-muted">
        <ListingImage
          kind="product"
          src={item.coverImageUrl}
          alt={item.title}
          fill
          aboveFold
          sizes="(max-width: 448px) 100vw, 448px"
          className="object-cover"
        />
      </div>

      <div className="space-y-1.5 px-2.5 pb-2.5 pt-2.5 text-right">
        <h2 className="line-clamp-2 text-sm font-bold leading-5 text-foreground">
          {item.title}
        </h2>

        {metaParts.length > 0 ? (
          <div className="flex min-w-0 flex-wrap items-center justify-start gap-x-1.5 text-[10px] font-semibold">
            {metaParts.map((part, index) => (
              <Fragment key={part.key}>
                {index > 0 ? (
                  <span className="text-muted-foreground/50">|</span>
                ) : null}
                {part.node}
              </Fragment>
            ))}
          </div>
        ) : null}

        {locationLabel || item.promotionUntil ? (
          <div className="flex w-full flex-col items-start gap-1.5">
            {locationLabel ? (
              <div className="flex w-full items-center justify-start gap-1 text-[10px] text-muted-foreground">
                <MapPin className="size-3 shrink-0" />
                <span className="truncate text-right">{locationLabel}</span>
              </div>
            ) : null}

            {item.promotionUntil ? (
              <SpecialSaleCountdownChip until={item.promotionUntil} />
            ) : null}
          </div>
        ) : null}

        <div className="h-px w-full bg-border/70" />

        <div className="flex items-end justify-between gap-2">
          <SpecialSaleSaveButton
            entityType="OWNER_PRODUCT"
            entityId={item.id}
            detailPath={`/products/${item.id}`}
          />

          <div className="text-right">
            {item.isNegotiable ? (
              <p className="text-[11px] font-bold text-muted-foreground">
                توافقی
              </p>
            ) : hasDiscount ? (
              <div className="flex flex-wrap items-center justify-end gap-1">
                <span className="inline-flex items-center rounded bg-red-500 px-1 py-0.5 text-[9px] font-bold text-white tabular-nums">
                  {(item.discountPercent ?? 0).toLocaleString("fa-IR")}٪
                </span>
                {item.priceLabel ? (
                  <span className="text-[9px] text-muted-foreground line-through tabular-nums">
                    {item.priceLabel}
                  </span>
                ) : null}
                <p className="text-[13px] font-extrabold text-red-600 tabular-nums">
                  {item.discountedPriceLabel}
                  <span className="mr-1 text-[10px] font-bold text-red-600">تومان</span>
                </p>
              </div>
            ) : (
              <p className="text-[13px] font-extrabold text-primary">
                {item.priceLabel ?? "توافقی"}
                {item.priceLabel ? (
                  <span className="mr-1 text-[10px] font-bold">تومان</span>
                ) : null}
              </p>
            )}
          </div>
        </div>
      </div>
    </Link>
  );
};

type SpecialSaleAdCardProps = {
  item: ClassifiedFeedItem;
};

const SpecialSaleAdCard = ({ item }: SpecialSaleAdCardProps) => {
  const hasDiscount =
    item.discountPercent != null && item.discountedPriceLabel != null;
  const locationLabel = formatSpecialSaleLocation(
    item.provinceName,
    item.cityName,
  );

  return (
    <Link
      href={`/ads/${item.id}`}
      className="block overflow-hidden rounded-md border border-border/70 bg-card shadow-[0_8px_22px_rgba(0,0,0,0.07)]"
    >
      <div className="relative aspect-[1/0.76] w-full overflow-hidden bg-muted">
        <ListingImage
          kind="ad"
          src={item.coverImageUrl}
          alt={item.title}
          fill
          aboveFold
          sizes="(max-width: 448px) 100vw, 448px"
          className="object-cover"
        />
      </div>

      <div className="space-y-1.5 px-2.5 pb-2.5 pt-2.5 text-right">
        <h2 className="line-clamp-2 text-sm font-bold leading-5 text-foreground">
          {item.title}
        </h2>

        {locationLabel || item.promotionUntil ? (
          <div className="flex w-full flex-col items-start gap-1.5">
            {locationLabel ? (
              <div className="flex w-full items-center justify-start gap-1 text-[10px] text-muted-foreground">
                <MapPin className="size-3 shrink-0" />
                <span className="truncate text-right">{locationLabel}</span>
              </div>
            ) : null}

            {item.promotionUntil ? (
              <SpecialSaleCountdownChip until={item.promotionUntil} />
            ) : null}
          </div>
        ) : null}

        <div className="h-px w-full bg-border/70" />

        <div className="flex items-end justify-between gap-2">
          <SpecialSaleSaveButton
            entityType="CLASSIFIED"
            entityId={item.id}
            detailPath={`/ads/${item.id}`}
          />

          <div className="text-right">
            {item.isListingExpired ? (
              <p className="text-[11px] font-bold text-red-600">منقضی</p>
            ) : item.isShopInquiry ? (
              <p className="text-[11px] font-bold text-muted-foreground">
                استعلام قیمت
              </p>
            ) : item.isNegotiable ? (
              <p className="text-[11px] font-bold text-muted-foreground">
                توافقی
              </p>
            ) : hasDiscount ? (
              <div className="flex flex-wrap items-center justify-end gap-1">
                <span className="inline-flex items-center rounded bg-red-500 px-1 py-0.5 text-[9px] font-bold text-white tabular-nums">
                  {(item.discountPercent ?? 0).toLocaleString("fa-IR")}٪
                </span>
                {item.priceLabel ? (
                  <span className="text-[9px] text-muted-foreground line-through tabular-nums">
                    {item.priceLabel}
                  </span>
                ) : null}
                <p className="text-[13px] font-extrabold text-red-600 tabular-nums">
                  {item.discountedPriceLabel}
                  <span className="mr-1 text-[10px] font-bold text-red-600">تومان</span>
                </p>
              </div>
            ) : (
              <p className="text-[13px] font-extrabold text-primary">
                {item.priceLabel ?? "توافقی"}
                {item.priceLabel ? (
                  <span className="mr-1 text-[10px] font-bold">تومان</span>
                ) : null}
              </p>
            )}
          </div>
        </div>
      </div>
    </Link>
  );
};

const SpecialSalesPageInner = () => {
  const goBack = useNavigateBack("/");
  const [tabParam, setTabParam] = useQueryState(
    "tab",
    parseAsString.withDefault("products").withOptions({ history: "replace", shallow: true }),
  );
  const [hideBanner] = useQueryState(
    "hideBanner",
    parseAsBoolean.withDefault(false),
  );
  const [hideTabs] = useQueryState(
    "hideTabs",
    parseAsBoolean.withDefault(false),
  );
  const [searchParam, setSearchParam] = useQueryState(
    "search",
    parseAsString.withDefault(""),
  );
  const [categoryId, setCategoryId] = useQueryState("category", parseAsInteger);
  const [priceMinParam, setPriceMinParam] = useQueryState(
    "priceMin",
    parseAsInteger,
  );
  const [priceMaxParam, setPriceMaxParam] = useQueryState(
    "priceMax",
    parseAsInteger,
  );

  const tab: SpecialSalesTab = tabParam === "ads" ? "ads" : "products";

  const [filterOpen, setFilterOpen] = useState(false);
  const [draftSearch, setDraftSearch] = useState(searchParam);
  const [draftCategoryId, setDraftCategoryId] = useState<number | null>(
    categoryId,
  );
  const [draftPriceMin, setDraftPriceMin] = useState(
    priceMinParam?.toString() ?? "",
  );
  const [draftPriceMax, setDraftPriceMax] = useState(
    priceMaxParam?.toString() ?? "",
  );

  const { data: productCategories = [] } =
    useClassifiedCategories("OWNER_PRODUCT");
  const { data: adCategories = [] } = useClassifiedCategories("CLASSIFIED");
  const categories = tab === "products" ? productCategories : adCategories;

  const productsQuery = useProductSpecialSalesFeed(24);
  const adsQuery = useClassifiedSpecialSalesFeed(24);

  const openFilterSheet = () => {
    setDraftSearch(searchParam);
    setDraftCategoryId(categoryId);
    setDraftPriceMin(priceMinParam?.toString() ?? "");
    setDraftPriceMax(priceMaxParam?.toString() ?? "");
    setFilterOpen(true);
  };

  const switchTab = (next: SpecialSalesTab) => {
    void setTabParam(next);
    void setCategoryId(null);
  };

  const filteredProducts = useMemo(() => {
    const items = productsQuery.data ?? [];
    const bySearch = items.filter((item) =>
      matchesSearch(item.title, searchParam),
    );
    const byCategory =
      categoryId == null
        ? bySearch
        : bySearch.filter((item) => item.categoryId === categoryId);
    return filterProductsByPriceRange(byCategory, priceMinParam, priceMaxParam);
  }, [
    productsQuery.data,
    searchParam,
    categoryId,
    priceMinParam,
    priceMaxParam,
  ]);

  const filteredAds = useMemo(() => {
    const items = adsQuery.data ?? [];
    const bySearch = items.filter((item) =>
      matchesSearch(item.title, searchParam),
    );
    const byCategory =
      categoryId == null
        ? bySearch
        : bySearch.filter((item) => item.categoryId === categoryId);
    return filterByPriceRange(byCategory, priceMinParam, priceMaxParam);
  }, [adsQuery.data, searchParam, categoryId, priceMinParam, priceMaxParam]);

  const activeFilterCount = useMemo(() => {
    let count = 0;
    if (searchParam.trim()) count += 1;
    if (categoryId != null) count += 1;
    if (priceMinParam != null || priceMaxParam != null) count += 1;
    return count;
  }, [searchParam, categoryId, priceMinParam, priceMaxParam]);

  const applyFilters = () => {
    void setSearchParam(draftSearch.trim() || null);
    void setCategoryId(draftCategoryId);
    const min = draftPriceMin ? Number(draftPriceMin) : null;
    const max = draftPriceMax ? Number(draftPriceMax) : null;
    void setPriceMinParam(
      Number.isFinite(min) && min != null && min > 0 ? min : null,
    );
    void setPriceMaxParam(
      Number.isFinite(max) && max != null && max > 0 ? max : null,
    );
    setFilterOpen(false);
  };

  const clearFilters = () => {
    setDraftSearch("");
    setDraftCategoryId(null);
    setDraftPriceMin("");
    setDraftPriceMax("");
    void setSearchParam(null);
    void setCategoryId(null);
    void setPriceMinParam(null);
    void setPriceMaxParam(null);
    setFilterOpen(false);
  };

  const isLoading =
    tab === "products" ? productsQuery.isLoading : adsQuery.isLoading;
  const visibleItems = tab === "products" ? filteredProducts : filteredAds;
  const hasActiveFilters = activeFilterCount > 0;

  return (
    <div
      className="mx-auto min-h-dvh w-full max-w-md overflow-x-hidden bg-muted/30 pb-28"
      dir="rtl"
    >
      <header className="sticky top-0 z-20 bg-background/90 backdrop-blur-md">
        <div className="flex items-center gap-2 border-b border-border/60 px-3 py-2.5">
          <button
            type="button"
            onClick={goBack}
            className="flex size-9 shrink-0 items-center justify-center rounded-full text-muted-foreground transition hover:bg-muted hover:text-foreground"
            aria-label="بازگشت"
          >
            <ChevronRight className="size-5" />
          </button>
          <div className="min-w-0 flex-1 text-center">
            <h1 className="truncate text-sm font-semibold text-foreground">
            پیشنهادات منتخب اول‌کشاورز

            </h1>
            <p className="truncate text-[11px] text-muted-foreground">
            </p>
          </div>
          <button
            type="button"
            onClick={openFilterSheet}
            className={cn(
              "relative flex size-9 shrink-0 items-center justify-center rounded-full transition",
              hasActiveFilters
                ? "bg-primary/10 text-primary"
                : "text-muted-foreground hover:bg-muted hover:text-foreground",
            )}
            aria-label="جستجو و فیلتر"
          >
            <Search className="size-5" />
            {hasActiveFilters ? (
              <span className="absolute -left-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-primary px-0.5 text-[9px] font-bold text-primary-foreground">
                {activeFilterCount.toLocaleString("fa-IR")}
              </span>
            ) : null}
          </button>
        </div>

        {!hideTabs ? (
          <div className="px-3 py-2.5">
            <div
              role="tablist"
              aria-label="نوع فروش ویژه"
              className="flex rounded-xl bg-muted/80 p-1"
            >
              {TABS.map((item) => {
                const active = tab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => switchTab(item.id)}
                    className={cn(
                      "flex-1 rounded-lg py-2 text-center text-[13px] transition",
                      active
                        ? "bg-background font-bold text-foreground shadow-sm"
                        : "font-medium text-muted-foreground hover:text-foreground",
                    )}
                  >
                    {item.label}
                  </button>
                );
              })}
            </div>
          </div>
        ) : null}
      </header>

      <main className={cn("min-w-0 pb-3", hideBanner ? "pt-3" : "pt-0")}>
        {tab === "products" ? (
          <>
            {!hideBanner ? (
              <CrossPromoBanner
                href="/special-sales?tab=ads"
                src="/static-banners/special-products.webp"
                alt="مشاهده آگهی‌های فروش ویژه"
                width={1531}
                height={456}
              />
            ) : null}
            {isLoading ? (
              <ProductListShimmer count={8} />
            ) : visibleItems.length === 0 ? (
              <p className="px-4 py-16 text-center text-sm text-muted-foreground">
                {hasActiveFilters
                  ? "نتیجه‌ای با این جستجو یا فیلتر پیدا نشد."
                  : "فعلاً محصول فروش ویژه‌ای فعال نیست."}
              </p>
            ) : (
              <div className="grid grid-cols-2 gap-3 px-3">
                {filteredProducts.map((item) => (
                  <SpecialSaleProductCard key={item.id} item={item} />
                ))}
              </div>
            )}
          </>
        ) : (
          <>
            {!hideBanner ? (
              <CrossPromoBanner
                href="/special-sales?tab=products"
                src="/static-banners/special-ads.webp"
                alt="مشاهده محصولات فروش ویژه"
                width={1529}
                height={380}
              />
            ) : null}
            {isLoading ? (
              <AdGridShimmer count={8} />
            ) : visibleItems.length === 0 ? (
              <p className="px-4 py-16 text-center text-sm text-muted-foreground">
                {hasActiveFilters
                  ? "نتیجه‌ای با این جستجو یا فیلتر پیدا نشد."
                  : "فعلاً آگهی فروش ویژه‌ای فعال نیست."}
              </p>
            ) : (
              <div className="grid grid-cols-2 gap-3 px-3">
                {filteredAds.map((item) => (
                  <SpecialSaleAdCard key={item.id} item={item} />
                ))}
              </div>
            )}
          </>
        )}
      </main>

      <SpecialSalesFilterSheet
        open={filterOpen}
        onOpenChange={setFilterOpen}
        title={tab === "products" ? "جستجو در محصولات" : "جستجو در آگهی‌ها"}
        searchPlaceholder={
          tab === "products" ? "نام محصول را بنویسید…" : "نام آگهی را بنویسید…"
        }
        search={draftSearch}
        onSearchChange={setDraftSearch}
        categories={categories}
        categoryId={draftCategoryId}
        onCategoryChange={setDraftCategoryId}
        priceMin={draftPriceMin}
        priceMax={draftPriceMax}
        onPriceMinChange={setDraftPriceMin}
        onPriceMaxChange={setDraftPriceMax}
        onApply={applyFilters}
        onClear={clearFilters}
      />

      <MobileTabBarWithSuspense />
    </div>
  );
};

export const SpecialSalesPageView = () => (
  <Suspense fallback={null}>
    <SpecialSalesPageInner />
  </Suspense>
);

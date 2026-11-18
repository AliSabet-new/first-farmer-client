"use client";

import { Image, ListingImage } from "@/components/app-image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  BadgeCheck,
  Building2,
  ChevronLeft,
  Loader2,
  MapPin,
  Package,
  Search,
  SlidersHorizontal,
  Star,
  UserRound,
  X,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { BottomActionSheet } from "@/components/bottom-action-sheet";
import {
  MOBILE_FIXED_HEADER_PT,
  MobileFixedPageHeader,
} from "@/components/mobile-fixed-page-header.view";
import { useNavigateBack } from "@/hooks/use-navigate-back";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { useBusinessesFeed } from "@/features/businesses/api/use-businesses-feed.api";
import type { SupplierFeedSort } from "@/features/businesses/api/use-businesses-feed.api";
import { useSupplierFeedSuggest } from "@/features/businesses/api/use-supplier-feed-suggest.api";
import {
  buildBusinessPublicHref,
  buildSupplierListingDetailHref,
  businessKindCatalogSingularLabel,
  businessKindFeedPath,
  businessKindRequestPath,
  businessKindSuppliersFeedTitle,
  type BusinessKind,
} from "@/features/businesses/business-kind";
import type { BusinessProfile } from "@/features/businesses/types";
import { resolveBusinessDisplayName } from "@/features/businesses/utils/business-display-name";
import { normalizeBusinessProductToCardItem } from "@/features/businesses/utils/business-product-card.utils";
import { formatPrice } from "@/features/businesses/utils/marketplace-labels.utils";
import {
  EQUIPMENT_SUPPLIER_ROLE_LABELS,
  EQUIPMENT_SUPPLIER_ROLES,
  INPUTS_SUPPLIER_ROLE_LABELS,
  INPUTS_SUPPLIER_ROLES,
  PRODUCT_SUPPLIER_ROLE_LABELS,
  PRODUCT_SUPPLIER_ROLES,
  labelSupplierRoles,
} from "@/features/suppliers/apply/supplier-apply.constants";
import {
  profileInitials,
  resolveStorageUrl,
} from "@/features/profile/profile.utils";
import { useProfile } from "@/features/profile/api/use-profile.api";
import { FeedSearchSuggestPanel } from "@/features/marketplace/components/feed-search-suggest-panel.view";
import { useFeedRecentSearches } from "@/features/marketplace/hooks/use-feed-recent-searches";
import { cn } from "@/lib/utils";
import { asStringList } from "@/lib/as-string-list";
import { useDebounce } from "@/hooks/use-debounce";
import { useIsAuthenticated } from "@/hooks/use-is-authenticated";
import { supplyRequestCopy } from "@/features/marketplace/components/supply-request-form.shared";

const PRODUCT_PREVIEW_COUNT = 3;
const SUPPLY_REQUEST_BUTTON_LABEL = "ثبت درخواست تأمین";

const filterSheetCopy = (kind: BusinessKind) => {
  const catalog = businessKindCatalogSingularLabel(kind);
  if (kind === "INPUTS") {
    return {
      title: "فیلتر تأمین‌کنندگان نهاده",
      description: "مرتب‌سازی و محدود کردن نتایج جستجو",
      catalogLabel: "فقط دارای نهاده در کاتالوگ",
    };
  }
  if (kind === "EQUIPMENT") {
    return {
      title: "فیلتر تأمین‌کنندگان تجهیزات",
      description: "مرتب‌سازی و محدود کردن نتایج جستجو",
      catalogLabel: "فقط دارای تجهیزات در کاتالوگ",
    };
  }
  return {
    title: "فیلتر تأمین‌کنندگان محصول",
    description: "مرتب‌سازی و محدود کردن نتایج جستجو",
    catalogLabel: "فقط دارای محصول در کاتالوگ",
  };
};

const roleFiltersFor = (kind: BusinessKind) => {
  if (kind === "INPUTS") {
    return [
      { id: "ALL" as const, label: "همه" },
      ...INPUTS_SUPPLIER_ROLES.map((role) => ({
        id: role,
        label: INPUTS_SUPPLIER_ROLE_LABELS[role],
      })),
    ];
  }
  if (kind === "EQUIPMENT") {
    return [
      { id: "ALL" as const, label: "همه" },
      ...EQUIPMENT_SUPPLIER_ROLES.map((role) => ({
        id: role,
        label: EQUIPMENT_SUPPLIER_ROLE_LABELS[role],
      })),
    ];
  }
  return [
    { id: "ALL" as const, label: "همه" },
    ...PRODUCT_SUPPLIER_ROLES.map((role) => ({
      id: role,
      label: PRODUCT_SUPPLIER_ROLE_LABELS[role],
    })),
  ];
};

type SupplierSort = SupplierFeedSort;

const SORT_OPTIONS: Array<{ id: SupplierSort; label: string }> = [
  { id: "default", label: "پیش‌فرض" },
  { id: "newest", label: "جدیدترین" },
  { id: "rating", label: "بالاترین امتیاز" },
  { id: "products", label: "بیشترین کاتالوگ" },
  { id: "experience", label: "بیشترین سابقه" },
];

const fa = (n: number) => n.toLocaleString("fa-IR");

const formatScore = (score: number) =>
  score.toLocaleString("fa-IR", {
    minimumFractionDigits: 1,
    maximumFractionDigits: 1,
  });

const resolveRoleLine = (roles: unknown, _kind: BusinessKind) => {
  const line = labelSupplierRoles(asStringList(roles));
  if (!line) return null;
  return line.split("، ").slice(0, 2).join(" و ");
};

export const SuppliersFeedView = ({
  kind = "PRODUCT",
}: {
  kind?: BusinessKind;
}) => {
  const router = useRouter();
  const goBack = useNavigateBack("/");
  const requestCopy = supplyRequestCopy(kind);
  const requestHref = businessKindRequestPath(kind);
  const { isLoading: profileLoading } = useProfile();
  const isAuthenticated = useIsAuthenticated();
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState<"ALL" | string>("ALL");
  const [sortBy, setSortBy] = useState<SupplierSort>("default");
  const [verifiedOnly, setVerifiedOnly] = useState(false);
  const [hasProductsOnly, setHasProductsOnly] = useState(false);
  const [draftSortBy, setDraftSortBy] = useState<SupplierSort>("default");
  const [draftVerifiedOnly, setDraftVerifiedOnly] = useState(false);
  const [draftHasProductsOnly, setDraftHasProductsOnly] = useState(false);
  const [filterOpen, setFilterOpen] = useState(false);
  const [searchFocused, setSearchFocused] = useState(false);
  const [committedSearch, setCommittedSearch] = useState("");
  const searchWrapRef = useRef<HTMLDivElement>(null);
  const debouncedSuggest = useDebounce(search, 350);
  const feedFilters = useMemo(
    () => ({
      search: committedSearch.trim() || undefined,
      role: roleFilter !== "ALL" ? roleFilter : undefined,
      sort: sortBy,
      verifiedOnly: verifiedOnly || undefined,
      hasProductsOnly: hasProductsOnly || undefined,
    }),
    [committedSearch, roleFilter, sortBy, verifiedOnly, hasProductsOnly],
  );
  const {
    items,
    total,
    isInitialLoading,
    canLoadMore,
    isFetchingNextPage,
    fetchNextPage,
  } = useBusinessesFeed(feedFilters, kind);
  const loadMoreRef = useRef<HTMLDivElement>(null);
  const feedRecentKey =
    kind === "INPUTS"
      ? "inputs-suppliers"
      : kind === "EQUIPMENT"
        ? "equipment-suppliers"
        : "product-suppliers";
  const { recent, addRecent, removeRecent, clearRecent } =
    useFeedRecentSearches(feedRecentKey);
  const suggestEnabled = searchFocused && debouncedSuggest.trim().length >= 2;
  const suggestQuery = useSupplierFeedSuggest(
    kind,
    debouncedSuggest,
    suggestEnabled,
  );
  const catalogSingular = businessKindCatalogSingularLabel(kind);
  const searchPlaceholder =
    kind === "INPUTS"
      ? "جستجوی تأمین‌کننده یا نهاده…"
      : kind === "EQUIPMENT"
        ? "جستجوی تأمین‌کننده یا تجهیزات…"
        : "جستجوی تأمین‌کننده یا محصول…";

  const commitSearch = (term: string) => {
    const next = term.trim();
    setSearch(next);
    setCommittedSearch(next);
    setSearchFocused(false);
    if (next) addRecent(next);
  };

  useEffect(() => {
    if (!searchFocused) return;
    const onPointerDown = (event: MouseEvent | TouchEvent) => {
      const target = event.target as Node | null;
      if (target && searchWrapRef.current?.contains(target)) return;
      setSearchFocused(false);
    };
    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("touchstart", onPointerDown);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("touchstart", onPointerDown);
    };
  }, [searchFocused]);

  const selectRoleFilter = (role: "ALL" | string) => {
    setRoleFilter(role);
  };
  const ROLE_FILTERS = roleFiltersFor(kind);

  const openSupplyRequest = () => {
    if (profileLoading) return;
    if (!isAuthenticated) {
      window.location.assign(
        `/auth/signin?backlink=${encodeURIComponent(requestHref)}`,
      );
      return;
    }
    router.push(requestHref);
  };

  const openFilterSheet = () => {
    setDraftSortBy(sortBy);
    setDraftVerifiedOnly(verifiedOnly);
    setDraftHasProductsOnly(hasProductsOnly);
    setFilterOpen(true);
  };

  const handleFilterOpenChange = (open: boolean) => {
    setFilterOpen(open);
  };

  const applyFilters = () => {
    setSortBy(draftSortBy);
    setVerifiedOnly(draftVerifiedOnly);
    setHasProductsOnly(draftHasProductsOnly);
    setFilterOpen(false);
  };

  const clearFilters = () => {
    setSearch("");
    setCommittedSearch("");
    setDraftSortBy("default");
    setDraftVerifiedOnly(false);
    setDraftHasProductsOnly(false);
    setRoleFilter("ALL");
    setSortBy("default");
    setVerifiedOnly(false);
    setHasProductsOnly(false);
    setFilterOpen(false);
  };

  const hasSecondaryFilters =
    sortBy !== "default" || verifiedOnly || hasProductsOnly;

  const hasActiveFilter = roleFilter !== "ALL" || hasSecondaryFilters;

  const activeFilterCount =
    (roleFilter !== "ALL" ? 1 : 0) +
    (sortBy !== "default" ? 1 : 0) +
    (verifiedOnly ? 1 : 0) +
    (hasProductsOnly ? 1 : 0);

  useEffect(() => {
    const el = loadMoreRef.current;
    if (!el || !canLoadMore) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) fetchNextPage();
      },
      { rootMargin: "240px" },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [canLoadMore, fetchNextPage]);

  const hasQueryOrFilter =
    Boolean(committedSearch.trim()) ||
    roleFilter !== "ALL" ||
    sortBy !== "default" ||
    verifiedOnly ||
    hasProductsOnly;

  const catalogItemLabel = catalogSingular;
  const filterCopy = filterSheetCopy(kind);
  const suggestListings = (suggestQuery.data?.listings ?? []).map((item) => ({
    id: item.id,
    href: buildSupplierListingDetailHref(item.business.slug, item.id, kind),
    title: item.title,
    subtitle: item.business.name,
    priceLabel: item.priceLabel,
    imageUrl: item.imageUrl,
  }));
  const suggestEntities = (suggestQuery.data?.suppliers ?? []).map((item) => ({
    id: item.id,
    href: buildBusinessPublicHref(item.slug, kind),
    title: item.name,
    subtitle: item.cityName,
    meta:
      item.productsCount && item.productsCount > 0
        ? `${fa(item.productsCount)} ${catalogSingular}`
        : null,
    imageUrl: item.logoUrl,
  }));

  return (
    <div
      className="mx-auto min-h-dvh w-full max-w-md bg-[#f7f8f6] pb-28 text-[#1a1c1a]"
      dir="rtl"
    >
      <MobileFixedPageHeader
        title={businessKindSuppliersFeedTitle(kind)}
        onBack={goBack}
        centerTitle
        borderClassName="border-[#e5eae6]"
        className="bg-[#f7f8f6] shadow-sm"
        right={
          <button
            type="button"
            onClick={openFilterSheet}
            className={cn(
              "relative flex size-9 items-center justify-center rounded-full transition active:scale-95",
              hasActiveFilter
                ? "bg-primary/10 text-primary hover:bg-primary/15"
                : "text-[#1a1c1a] hover:bg-black/4",
            )}
            aria-label="فیلترها"
          >
            <SlidersHorizontal className="size-4.5" />
            {hasActiveFilter ? (
              <span className="absolute left-0.5 top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-primary px-1 text-[9px] font-bold text-primary-foreground ring-2 ring-[#f7f8f6]">
                {fa(activeFilterCount)}
              </span>
            ) : null}
          </button>
        }
      />

      <div className={MOBILE_FIXED_HEADER_PT}>
        <div className="border-b border-[#e5eae6] bg-[#f7f8f6] px-4 pb-2.5">
          <div className="relative" ref={searchWrapRef}>
            <Search className="pointer-events-none absolute right-3.5 top-1/2 size-4 -translate-y-1/2 text-[#8a928a]" />
            <Input
              className="h-11 rounded-2xl border-0 bg-white pr-10 pl-10 text-[13px] text-[#1a1c1a] shadow-[0_1px_2px_rgba(26,28,26,0.04)] ring-1 ring-[#e5eae6] transition placeholder:text-[#9aa19a] focus-visible:ring-2 focus-visible:ring-primary/25"
              placeholder={searchPlaceholder}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              onFocus={() => setSearchFocused(true)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  commitSearch(search);
                }
                if (e.key === "Escape") setSearchFocused(false);
              }}
              enterKeyHint="search"
            />
            {search ? (
              <button
                type="button"
                onClick={() => {
                  setSearch("");
                  setCommittedSearch("");
                }}
                className="absolute left-2.5 top-1/2 flex size-7 -translate-y-1/2 items-center justify-center rounded-full text-[#8a928a] transition hover:bg-[#f4f4f0] hover:text-[#1a1c1a]"
                aria-label="پاک کردن جستجو"
              >
                <X className="size-3.5" />
              </button>
            ) : null}
            <FeedSearchSuggestPanel
              open={searchFocused}
              query={search}
              loading={suggestQuery.isFetching}
              recent={recent}
              listingsLabel={
                kind === "INPUTS"
                  ? "نهاده‌های هم‌خوان"
                  : kind === "EQUIPMENT"
                    ? "تجهیزات هم‌خوان"
                    : "محصولات هم‌خوان"
              }
              entitiesLabel="تأمین‌کنندگان"
              seeAllLabel={`همه تأمین‌کنندگان «{q}»`}
              listings={suggestListings}
              entities={suggestEntities}
              onCommitQuery={commitSearch}
              onRemoveRecent={removeRecent}
              onClearRecent={clearRecent}
            />
          </div>
        </div>

        <div className="flex items-center gap-0.5 overflow-x-auto border-b border-[#e5eae6] bg-[#f7f8f6] px-2 scrollbar-none">
          {ROLE_FILTERS.map((filter) => {
            const active = roleFilter === filter.id;
            return (
              <button
                key={filter.id}
                type="button"
                onClick={() => selectRoleFilter(filter.id)}
                className={cn(
                  "-mb-px shrink-0 px-3.5 py-2.5 text-[12px] transition",
                  active
                    ? "border-b-2 border-primary font-bold text-primary"
                    : "border-b-2 border-transparent font-medium text-[#6e7a6f] hover:text-[#1a1c1a]",
                )}
              >
                {filter.label}
              </button>
            );
          })}
        </div>

        {hasActiveFilter && !isInitialLoading ? (
          <div className="flex items-center gap-2 overflow-x-auto border-b border-[#e5eae6]/70 bg-white/80 px-4 py-2 scrollbar-none">
            {roleFilter !== "ALL" ? (
              <button
                type="button"
                onClick={() => selectRoleFilter("ALL")}
                className="inline-flex shrink-0 items-center gap-1 rounded-full bg-primary/8 px-2.5 py-1 text-[10px] font-semibold text-primary transition hover:bg-primary/12"
              >
                <Building2 className="size-3" />
                {ROLE_FILTERS.find((filter) => filter.id === roleFilter)?.label}
                <X className="size-3 opacity-70" />
              </button>
            ) : null}
            {sortBy !== "default" ? (
              <span className="shrink-0 rounded-full bg-primary/8 px-2.5 py-1 text-[10px] font-semibold text-primary">
                {SORT_OPTIONS.find((o) => o.id === sortBy)?.label}
              </span>
            ) : null}
            {verifiedOnly ? (
              <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-primary/8 px-2.5 py-1 text-[10px] font-semibold text-primary">
                <BadgeCheck className="size-3" />
                تأییدشده
              </span>
            ) : null}
            {hasProductsOnly ? (
              <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-primary/8 px-2.5 py-1 text-[10px] font-semibold text-primary">
                <Package className="size-3" />
                دارای {catalogItemLabel}
              </span>
            ) : null}
            <button
              type="button"
              onClick={clearFilters}
              className="mr-auto shrink-0 text-[10px] font-semibold text-[#6e7a6f] transition hover:text-primary"
            >
              پاک کردن
            </button>
          </div>
        ) : null}

        <main>
          {isInitialLoading ? (
            <div className="divide-y divide-[#e5eae6] bg-white">
              {Array.from({ length: 3 }).map((_, i) => (
                <div key={i} className="px-4 py-4">
                  <div className="mb-3.5 flex gap-3">
                    <Skeleton className="size-14 shrink-0 rounded-2xl" />
                    <div className="min-w-0 flex-1 space-y-2 pt-1">
                      <Skeleton className="h-4 w-36 rounded-md" />
                      <Skeleton className="h-3 w-24 rounded-md" />
                      <Skeleton className="h-3 w-32 rounded-md" />
                    </div>
                  </div>
                  <div className="grid grid-cols-3 gap-2">
                    {Array.from({ length: 3 }).map((__, j) => (
                      <div key={j} className="min-w-0 space-y-1.5">
                        <Skeleton className="aspect-4/3 rounded-xl" />
                        <Skeleton className="mx-auto h-3 w-16 rounded" />
                        <Skeleton className="mx-auto h-2.5 w-20 rounded" />
                        <Skeleton className="mx-auto h-2.5 w-16 rounded" />
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          ) : null}

          {!isInitialLoading && items.length === 0 ? (
            <div className="mx-4 mt-8 rounded-2xl bg-white px-6 py-12 text-center shadow-[0_1px_2px_rgba(26,28,26,0.04)] ring-1 ring-[#e5eae6]">
              <div className="mx-auto flex size-14 items-center justify-center rounded-2xl bg-[#f4f4f0]">
                <UserRound className="size-7 text-[#bdcabc]" />
              </div>
              <p className="mt-4 text-sm font-bold">
                {hasQueryOrFilter
                  ? "تأمین‌کننده‌ای با این نام یا محصول پیدا نشد"
                  : "هنوز تأمین‌کننده‌ای ثبت نشده"}
              </p>
              <p className="mt-1.5 text-xs leading-5 text-[#6e7a6f]">
                {hasQueryOrFilter
                  ? "فیلتر یا عبارت دیگری را امتحان کنید"
                  : `می‌توانید درخواست ${catalogSingular} ثبت کنید تا تأمین‌کنندگان به شما پیشنهاد دهند`}
              </p>
              {hasQueryOrFilter ? (
                <Button
                  variant="outline"
                  className="mt-5 rounded-xl"
                  onClick={clearFilters}
                >
                  پاک کردن فیلترها
                </Button>
              ) : (
                <Button
                  className="mt-5 rounded-xl bg-[#006a37] hover:bg-[#005229]"
                  onClick={openSupplyRequest}
                >
                  {SUPPLY_REQUEST_BUTTON_LABEL}
                </Button>
              )}
            </div>
          ) : null}

          {!isInitialLoading && items.length > 0 ? (
            <p className="px-4 py-2.5 pt-6 text-[11px] font-medium text-[#6e7a6f]">
              {fa(total)} تأمین‌کننده
              {canLoadMore ? "+" : ""}
            </p>
          ) : null}

          <div className="divide-y divide-[#e5eae6] bg-white pb-2">
            {items.map((business, index) => (
              <div key={business.id}>
                <SupplierCard
                  kind={kind}
                  business={business}
                  aboveFold={index === 0}
                />
                {index === 0 ? (
                  <SupplyRequestBanner
                    onRequest={openSupplyRequest}
                    title={requestCopy.bannerTitle}
                    body={requestCopy.bannerBody}
                    cta={SUPPLY_REQUEST_BUTTON_LABEL}
                  />
                ) : null}
              </div>
            ))}
          </div>

          {canLoadMore ? (
            <div
              ref={loadMoreRef}
              className="flex justify-center bg-white py-5"
            >
              {isFetchingNextPage ? (
                <Loader2 className="size-5 animate-spin text-primary" />
              ) : null}
            </div>
          ) : null}
        </main>
      </div>

      <BottomActionSheet
        open={filterOpen}
        onOpenChange={handleFilterOpenChange}
        title={filterCopy.title}
        description={filterCopy.description}
        showCloseButton
      >
        {roleFilter !== "ALL" ? (
          <div className="rounded-2xl border border-primary/15 bg-primary/5 px-3.5 py-3 text-right text-xs text-muted-foreground">
            <span className="font-semibold text-foreground">نوع فعالیت: </span>
            {ROLE_FILTERS.find((filter) => filter.id === roleFilter)?.label}
          </div>
        ) : null}

        <div className="space-y-2.5 text-right">
          <p className="text-[13px] font-semibold text-foreground">مرتب‌سازی</p>
          <div className="flex flex-wrap justify-start gap-2">
            {SORT_OPTIONS.map((option) => {
              const active = draftSortBy === option.id;
              return (
                <button
                  key={option.id}
                  type="button"
                  onClick={() => setDraftSortBy(option.id)}
                  className={cn(
                    "rounded-full border px-3.5 py-2 text-xs font-medium transition active:scale-[0.98]",
                    active
                      ? "border-primary bg-primary text-primary-foreground"
                      : "border-border bg-background text-muted-foreground hover:border-primary/30 hover:text-foreground",
                  )}
                >
                  {option.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="space-y-2.5 text-right">
          <p className="text-[13px] font-semibold text-foreground">گزینه‌ها</p>
          <button
            type="button"
            onClick={() => setDraftVerifiedOnly((value) => !value)}
            className={cn(
              "flex w-full items-center justify-between gap-3 rounded-2xl border px-3.5 py-3.5 text-sm font-medium transition active:scale-[0.99]",
              draftVerifiedOnly
                ? "border-primary/35 bg-primary/5 text-foreground"
                : "border-border bg-background text-muted-foreground",
            )}
          >
            <span className="inline-flex items-center gap-2.5">
              <span
                className={cn(
                  "flex size-8 shrink-0 items-center justify-center rounded-xl",
                  draftVerifiedOnly ? "bg-primary/10" : "bg-muted",
                )}
              >
                <BadgeCheck className="size-4 text-primary" />
              </span>
              <span className="text-right">فقط تأمین‌کنندگان تأییدشده</span>
            </span>
            <span
              dir="ltr"
              className={cn(
                "relative h-5 w-9 shrink-0 rounded-full transition",
                draftVerifiedOnly ? "bg-primary" : "bg-muted",
              )}
            >
              <span
                className={cn(
                  "absolute top-0.5 left-0.5 size-4 rounded-full bg-white shadow transition",
                  draftVerifiedOnly && "translate-x-4",
                )}
              />
            </span>
          </button>

          <button
            type="button"
            onClick={() => setDraftHasProductsOnly((value) => !value)}
            className={cn(
              "flex w-full items-center justify-between gap-3 rounded-2xl border px-3.5 py-3.5 text-sm font-medium transition active:scale-[0.99]",
              draftHasProductsOnly
                ? "border-primary/35 bg-primary/5 text-foreground"
                : "border-border bg-background text-muted-foreground",
            )}
          >
            <span className="inline-flex items-center gap-2.5">
              <span
                className={cn(
                  "flex size-8 shrink-0 items-center justify-center rounded-xl",
                  draftHasProductsOnly ? "bg-primary/10" : "bg-muted",
                )}
              >
                <Package className="size-4 text-primary" />
              </span>
              <span className="text-right">{filterCopy.catalogLabel}</span>
            </span>
            <span
              dir="ltr"
              className={cn(
                "relative h-5 w-9 shrink-0 rounded-full transition",
                draftHasProductsOnly ? "bg-primary" : "bg-muted",
              )}
            >
              <span
                className={cn(
                  "absolute top-0.5 left-0.5 size-4 rounded-full bg-white shadow transition",
                  draftHasProductsOnly && "translate-x-4",
                )}
              />
            </span>
          </button>
        </div>

        <div className="flex gap-2.5 pt-1" dir="rtl">
          <button
            type="button"
            onClick={applyFilters}
            className="flex-[1.4] rounded-xl bg-primary py-3 text-sm font-semibold text-primary-foreground transition hover:bg-primary/90 active:scale-[0.99]"
          >
            اعمال فیلتر
          </button>
          <button
            type="button"
            onClick={clearFilters}
            className="flex-1 rounded-xl border border-border py-3 text-sm font-semibold text-muted-foreground transition hover:bg-muted/50 active:scale-[0.99]"
          >
            پاک کردن
          </button>
        </div>
      </BottomActionSheet>
    </div>
  );
};

const SupplyRequestBanner = ({
  onRequest,
  title,
  body,
  cta,
}: {
  onRequest: () => void;
  title: string;
  body: string;
  cta: string;
}) => (
  <section className="relative mx-4 my-3.5 overflow-hidden rounded-2xl bg-linear-to-l from-[#006a37] to-[#0B8F4D] p-4 text-white shadow-[0_8px_24px_rgba(0,106,55,0.16)]">
    <div className="pointer-events-none absolute -left-8 -top-10 size-32 rounded-full bg-white/10" />
    <div className="pointer-events-none absolute -bottom-12 left-16 size-28 rounded-full bg-white/5" />

    <div className="relative min-w-0">
      <h2 className="text-[15px] font-bold leading-7">{title}</h2>
      <p className="mt-2 text-[12px] leading-6 text-white/85">{body}</p>
    </div>

    <button
      type="button"
      onClick={onRequest}
      className="relative mt-4 flex h-10 w-full items-center justify-center rounded-xl bg-white text-[13px] font-bold text-[#006a37] shadow-sm transition hover:bg-white/95 active:scale-[0.99]"
    >
      {cta}
    </button>
  </section>
);

const SupplierCard = ({
  business,
  kind = "PRODUCT",
  aboveFold = false,
}: {
  business: BusinessProfile;
  kind?: BusinessKind;
  aboveFold?: boolean;
}) => {
  const owner = business.owner;
  const name = resolveBusinessDisplayName(business);
  const avatarUrl = resolveStorageUrl(
    business.media?.logoUrl ||
      business.logoPath ||
      business.logoUrl ||
      owner?.avatar ||
      business.media?.ownerAvatarUrl,
  );
  const location = [business.cityName, business.provinceName]
    .filter(Boolean)
    .join("، ");
  const products = business.products ?? [];
  const productsCount = business.productsCount ?? products.length;
  const roleLine = resolveRoleLine(business.supplierRoles, kind);
  const trustLevel = business.trustLevel ?? (owner?.isVerified ? 1 : 0);
  const reviewsCount =
    business.stats?.reviewsCount ?? business.stats?.reviewCount ?? 0;
  const averageScore =
    business.stats?.averageScore != null &&
    Number.isFinite(Number(business.stats.averageScore))
      ? Number(business.stats.averageScore)
      : null;
  const showRating =
    averageScore != null && averageScore > 0 && reviewsCount > 0;

  const catalogSingular = businessKindCatalogSingularLabel(kind ?? "PRODUCT");
  const preview = products.slice(0, PRODUCT_PREVIEW_COUNT);
  const remaining = Math.max(0, productsCount - preview.length);
  const isPremium = trustLevel >= 3;
  const isVerified = trustLevel >= 2;
  const businessKind = kind ?? "PRODUCT";
  const slug = business.slug ?? "";
  const profileHref = buildBusinessPublicHref(slug, businessKind);
  const matchedTitles = (business.matchedListingTitles ?? [])
    .map((title) => title.trim())
    .filter(Boolean)
    .slice(0, 2);
  const matchChip =
    matchedTitles.length > 0 ? `شامل: ${matchedTitles.join("، ")}` : null;

  const listingPreview = (
    product: (typeof preview)[number],
    index: number,
  ) => {
    const card = normalizeBusinessProductToCardItem(product, {
      cityName: business.cityName,
      provinceName: business.provinceName,
    });
    const cover = card.coverImageUrl;
    const isLast = index === preview.length - 1;
    const showPlus = isLast && remaining > 0;
    const isCatalog = card.kind === "SUPPLIER_CATALOG";
    const ownerPriceLabel =
      !isCatalog && product.price != null
        ? formatPrice(product.price, {
            isNegotiable: product.isNegotiable,
          })
        : null;
    const href = showPlus
      ? profileHref
      : buildSupplierListingDetailHref(slug, product.id, businessKind);
    const metaLine = card.minOrderValue
      ? `حداقل سفارش: ${card.minOrderValue}`
      : card.weightLabel?.trim()
        ? `ظرفیت تامین: ${card.weightLabel.trim()}`
        : card.brand?.trim() ||
          card.packSize?.trim() ||
          card.specLine?.trim() ||
          null;

    return (
      <Link
        key={product.id}
        href={href}
        className="flex min-w-0 flex-col overflow-hidden rounded-xl transition hover:opacity-95 active:scale-[0.99]"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="relative aspect-4/3 overflow-hidden rounded-xl bg-[#f4f4f0] ring-1 ring-[#e5eae6]/80">
          {cover ? (
            <ListingImage
              kind="product"
              src={cover}
              alt=""
              fill
              unoptimized
              aboveFold={aboveFold}
              className="object-cover transition duration-500 group-hover:scale-[1.04]"
            />
          ) : (
            <div className="flex size-full items-center justify-center text-[#bdcabc]">
              <Package className="size-5" />
            </div>
          )}
          {showPlus ? (
            <div className="absolute inset-0 flex items-center justify-center bg-[#1a1c1a]/55 backdrop-blur-[1px]">
              <span className="text-[16px] font-black tabular-nums text-white">
                +{fa(remaining)}
              </span>
            </div>
          ) : null}
        </div>

        <div className="min-w-0 space-y-0.5 overflow-hidden px-1.5 pt-1.5 text-right">
          {card.priceFromValue ? (
            <div className="flex min-w-0 items-center gap-1">
              <p className="truncate text-[10px] font-extrabold leading-4 tabular-nums text-primary">
                {card.priceFromValue}
              </p>
              {card.discountPercent != null && card.discountPercent > 0 ? (
                <span className="shrink-0 rounded bg-rose-50 px-1 py-px text-[8px] font-bold text-rose-600">
                  {card.discountPercent.toLocaleString("fa-IR")}٪
                </span>
              ) : null}
            </div>
          ) : ownerPriceLabel ? (
            <p className="truncate text-[10px] font-extrabold leading-4 tabular-nums text-primary">
              {ownerPriceLabel}
            </p>
          ) : null}
          <p className="line-clamp-1 overflow-hidden break-words text-[11px] font-semibold leading-4 text-[#1a1c1a] [overflow-wrap:anywhere]">
            {card.title}
          </p>
          {metaLine ? (
            <p className="line-clamp-1 truncate text-[10px] font-medium leading-4 text-[#6f7a6e]">
              {metaLine}
            </p>
          ) : null}
        </div>
      </Link>
    );
  };

  return (
    <article className="group block bg-white px-4 py-4 transition active:bg-[#f7f8f6]">
      <Link href={profileHref} className="mb-3.5 flex items-start gap-3">
        <div
          className={cn(
            "relative size-14 shrink-0 overflow-hidden rounded-2xl bg-[#f4f4f0]",
            isPremium
              ? "ring-2 ring-amber-300/80"
              : isVerified
                ? "ring-2 ring-primary/25"
                : "ring-1 ring-[#e5eae6]",
          )}
        >
          {avatarUrl ? (
            <Image
              src={avatarUrl}
              alt=""
              fill
              unoptimized
              aboveFold={aboveFold}
              className="object-cover"
            />
          ) : (
            <div className="flex size-full items-center justify-center bg-primary/10 text-primary">
              <span className="text-[14px] font-black">
                {profileInitials({ firstName: name })}
              </span>
            </div>
          )}
        </div>

        <div className="min-w-0 flex-1 pt-0.5">
          <div className="flex items-start gap-2">
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-1.5">
                <h3 className="text-[15px] font-bold leading-6 text-[#1a1c1a]">
                  {name}
                </h3>

                {isPremium ? (
                  <span className="inline-flex shrink-0 items-center gap-0.5 rounded-full bg-amber-50 px-2 py-0.5 text-[10px] font-bold text-amber-700 ring-1 ring-amber-200/80">
                    <BadgeCheck className="size-3 fill-amber-500 text-amber-500" />
                    برتر
                  </span>
                ) : isVerified ? (
                  <span className="inline-flex shrink-0 items-center gap-0.5 rounded-full bg-primary/10 px-2 py-0.5 text-[10px] font-bold text-primary">
                    <BadgeCheck className="size-3" />
                    تأیید شده
                  </span>
                ) : null}
              </div>

              {roleLine ? (
                <p className="mt-1 flex items-center gap-1 text-[11px] leading-4 text-[#6e7a6f]">
                  <Building2 className="size-3.5 shrink-0 opacity-70" />
                  <span className="truncate">{roleLine}</span>
                </p>
              ) : null}

              {matchChip ? (
                <p className="mt-1 inline-flex max-w-full items-center rounded-full bg-primary/8 px-2 py-0.5 text-[10px] font-semibold text-primary">
                  <span className="truncate">{matchChip}</span>
                </p>
              ) : null}

              <div className="mt-1 flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-[11px] leading-4 text-[#6e7a6f]">
                {location ? (
                  <span className="inline-flex min-w-0 items-center gap-0.5">
                    <MapPin className="size-3.5 shrink-0 opacity-70" />
                    <span className="truncate">{location}</span>
                  </span>
                ) : null}
                {business.listingMode === "BUY_LINK" ? (
                  <>
                    {location ? <span className="text-[#c5cbc5]">·</span> : null}
                    <span className="shrink-0 font-extrabold text-sky-800">فروشگاه آنلاین</span>
                  </>
                ) : null}
                {location && showRating ? (
                  <span className="text-[#c5cbc5]">·</span>
                ) : null}
                {showRating ? (
                  <span className="inline-flex items-center gap-0.5">
                    <Star className="size-3.5 fill-amber-400 text-amber-400" />
                    <span className="font-bold tabular-nums text-[#1a1c1a]">
                      {formatScore(averageScore)}
                    </span>
                    <span className="tabular-nums">({fa(reviewsCount)})</span>
                  </span>
                ) : null}
                {productsCount > 0 ? (
                  <>
                    {(location || showRating) && (
                      <span className="text-[#c5cbc5]">·</span>
                    )}
                    <span className="inline-flex items-center gap-0.5 tabular-nums">
                      <Package className="size-3.5 shrink-0 opacity-70" />
                      {fa(productsCount)} {catalogSingular}
                    </span>
                  </>
                ) : null}
              </div>
            </div>

            <ChevronLeft className="mt-1 size-4 shrink-0 text-[#c5cbc5] transition group-hover:text-primary" />
          </div>
        </div>
      </Link>

      {preview.length > 0 ? (
        <div className="grid grid-cols-3 items-stretch gap-2">
          {preview.map((product, index) => listingPreview(product, index))}
        </div>
      ) : (
        <Link
          href={profileHref}
          className="flex items-center justify-center gap-2 rounded-xl border border-dashed border-[#e5eae6] bg-[#fafbfa] py-5"
        >
          <Package className="size-4 text-[#bdcabc]" />
          <span className="text-[11px] font-medium text-[#6e7a6f]">
            بدون {catalogSingular}
          </span>
        </Link>
      )}
    </article>
  );
};

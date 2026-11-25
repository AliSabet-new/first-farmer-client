"use client";

import { useEffect, useRef, useState } from "react";
import { Image } from "@/components/app-image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  BadgeCheck,
  ChevronLeft,
  Clock3,
  Map as MapIcon,
  MapPin,
  Package,
  Search,
  SlidersHorizontal,
  UserRound,
  X,
} from "lucide-react";

import { BottomActionSheet } from "@/components/bottom-action-sheet";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import {
  MOBILE_FIXED_HEADER_PT,
  MobileFixedPageHeader,
} from "@/components/mobile-fixed-page-header.view";
import { useNavigateBack } from "@/hooks/use-navigate-back";
import { useServiceProvidersDirectory } from "@/features/service-providers/api/use-service-providers.api";
import { useServiceProviderSuggest } from "@/features/service-providers/api/use-service-provider-suggest.api";
import {
  SERVICE_CATEGORY_CONFIG,
  type ServiceCategoryPhase0,
} from "@/features/service-providers/service-category.registry";
import {
  SERVICE_PROVIDERS_HUB_PATH,
  serviceMapPath,
  serviceProviderPublicPath,
  serviceRequestPath,
} from "@/features/service-providers/service-providers.routes";
import type { ServiceProviderPublic } from "@/features/service-providers/types";
import {
  profileInitials,
  resolveStorageUrl,
} from "@/features/profile/profile.utils";
import { FeedSearchSuggestPanel } from "@/features/marketplace/components/feed-search-suggest-panel.view";
import { useFeedRecentSearches } from "@/features/marketplace/hooks/use-feed-recent-searches";
import { SearchCorrectionStrip } from "@/features/search/components/search-correction-strip.view";
import { useDebounce } from "@/hooks/use-debounce";
import { useIsAuthenticated } from "@/hooks/use-is-authenticated";
import { useProfile } from "@/features/profile/api/use-profile.api";
import { withReturnQuery } from "@/lib/auth-intent.utils";
import { greenhousePhotoForCrop } from "@/features/service-providers/browse/greenhouse-photos";
import { GreenhouseRequestTypeSheet } from "@/features/service-providers/greenhouse/greenhouse-request-type-sheet.view";
import {
  formatGreenhousePrice,
  greenhouseNeedParamsForTab,
} from "@/features/service-providers/greenhouse/greenhouse-ux";
import { SupplyDeliveryLocationField } from "@/features/marketplace/components/supply-delivery-location-field.view";
import { cn } from "@/lib/utils";

/** Deterministic fa digits — avoids SSR/client toLocaleString hydration drift. */
const FA_DIGITS = "۰۱۲۳۴۵۶۷۸۹";
const fa = (n: number) =>
  Math.trunc(n)
    .toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, "٬")
    .replace(/\d/g, (d) => FA_DIGITS[Number(d)] ?? d);

type GreenhouseTab = "all" | "nursery" | "capacity" | "space" | "seed";

type LabFilter = "" | "verified" | "SOIL" | "WATER" | "NUTRIENT";

const LAB_FILTERS: Array<{ id: LabFilter; label: string }> = [
  { id: "", label: "همه" },
  { id: "verified", label: "تأیید شده" },
  { id: "SOIL", label: "تست بافت خاک" },
  { id: "WATER", label: "آنالیز آب کشاورزی" },
  { id: "NUTRIENT", label: "آنالیز کود و برگ" },
];

const GREENHOUSE_TABS: Array<{ id: GreenhouseTab; label: string }> = [
  { id: "all", label: "همه" },
  { id: "nursery", label: "نشا" },
  { id: "capacity", label: "سفارش تولید نشا" },
  { id: "space", label: "اجاره فضای گلخانه" },
];

const REQUEST_BANNER = {
  DRONE: {
    title: "نیاز به سم‌پاشی با پهپاد دارید؟",
    body: "درخواست ثبت کنید تا ارائه‌دهندگان پهپاد، متناسب با زمان و محل کار شما پیشنهاد قیمت بفرستند.",
    cta: "ثبت درخواست خدمت",
  },
  COMBINE: {
    title: "نیاز به کمباین دارید؟",
    body: "درخواست ثبت کنید تا ارائه‌دهندگان کمباین، متناسب با زمان و محل کار شما پیشنهاد قیمت بفرستند.",
    cta: "ثبت درخواست خدمت",
  },
  LAB: {
    title: "نیاز به آزمایشگاه دارید؟",
    body: "درخواست ثبت کنید تا آزمایشگاه‌ها متناسب با نیاز شما پیشنهاد قیمت بفرستند.",
    cta: "ثبت درخواست خدمت",
  },
  GREENHOUSE: {
    title: "نیاز به خدمات گلخانه‌ای دارید؟",
    body: "درخواست خود را ثبت کنید تا گلخانه‌داران معتبر اول‌کشاورز، متناسب با نیاز شما، پیشنهادهای خود را ارسال کنند.",
    cta: "ثبت درخواست",
  },
} as const;

type ServiceProvidersListPageViewProps = {
  category: ServiceCategoryPhase0;
};

export const ServiceProvidersListPageView = ({
  category,
}: ServiceProvidersListPageViewProps) => {
  const router = useRouter();
  const goBack = useNavigateBack(SERVICE_PROVIDERS_HUB_PATH);
  const config = SERVICE_CATEGORY_CONFIG[category];
  const requestCopy = REQUEST_BANNER[category];
  const { isLoading: profileLoading } = useProfile();
  const isAuthenticated = useIsAuthenticated();
  const [search, setSearch] = useState("");
  const [committedSearch, setCommittedSearch] = useState("");
  const [forceOriginalSearch, setForceOriginalSearch] = useState(false);
  const [searchFocused, setSearchFocused] = useState(false);
  const [greenhouseTab, setGreenhouseTab] = useState<GreenhouseTab>("all");
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [needSheetOpen, setNeedSheetOpen] = useState(false);
  const [intent, setIntent] = useState<
    "" | "BUY_INVENTORY" | "RESERVE_CAPACITY" | "RENT_SPACE"
  >("");
  const [supplyMode, setSupplyMode] = useState<"" | "SEED_TO_SEEDLING">("");
  const [filterCrop, setFilterCrop] = useState("");
  const [filterVariety, setFilterVariety] = useState("");
  const [filterQty, setFilterQty] = useState("");
  const [filterDate, setFilterDate] = useState("");
  const [filterProvinceId, setFilterProvinceId] = useState<
    number | undefined
  >();
  const [filterCityId, setFilterCityId] = useState<number | undefined>();
  const [plantKind, setPlantKind] = useState<
    "" | "SEEDLING" | "SAPLING" | "POTTED_PLANT"
  >("");
  const [growingSystem, setGrowingSystem] = useState<
    "" | "SOIL" | "HYDROPONIC" | "SOILLESS" | "NFT" | "POT"
  >("");
  const [hasStock, setHasStock] = useState(false);
  const [hasCapacity, setHasCapacity] = useState(false);
  const [draftCrop, setDraftCrop] = useState("");
  const [draftVariety, setDraftVariety] = useState("");
  const [draftQty, setDraftQty] = useState("");
  const [draftDate, setDraftDate] = useState("");
  const [draftProvinceId, setDraftProvinceId] = useState<number | undefined>();
  const [draftCityId, setDraftCityId] = useState<number | undefined>();
  const [draftPlantKind, setDraftPlantKind] = useState<
    "" | "SEEDLING" | "SAPLING" | "POTTED_PLANT"
  >("");
  const [draftGrowingSystem, setDraftGrowingSystem] = useState<
    "" | "SOIL" | "HYDROPONIC" | "SOILLESS" | "NFT" | "POT"
  >("");
  const [draftHasStock, setDraftHasStock] = useState(false);
  const [draftHasCapacity, setDraftHasCapacity] = useState(false);
  const [labFilter, setLabFilter] = useState<LabFilter>("");
  const searchWrapRef = useRef<HTMLDivElement>(null);
  const isGreenhouse = category === "GREENHOUSE";
  const isLab = category === "LAB";
  const greenhouseFiltersActive =
    greenhouseTab !== "all" ||
    Boolean(filterCrop.trim()) ||
    Boolean(filterVariety.trim()) ||
    Boolean(filterQty.trim()) ||
    Boolean(filterDate.trim()) ||
    Boolean(filterCityId) ||
    Boolean(plantKind) ||
    Boolean(growingSystem) ||
    hasStock ||
    hasCapacity;
  const greenhouseFilterCount =
    (greenhouseTab !== "all" ? 1 : 0) +
    (filterCrop.trim() ? 1 : 0) +
    (filterVariety.trim() ? 1 : 0) +
    (filterQty.trim() ? 1 : 0) +
    (filterDate.trim() ? 1 : 0) +
    (filterCityId ? 1 : 0) +
    (plantKind ? 1 : 0) +
    (growingSystem ? 1 : 0) +
    (hasStock ? 1 : 0) +
    (hasCapacity ? 1 : 0);
  const debouncedSuggest = useDebounce(search, 350);
  const debouncedLiveSearch = useDebounce(search, 350);
  const feedSearch = isGreenhouse ? committedSearch : debouncedLiveSearch;

  const greenhouseDirectorySearch = (() => {
    if (!isGreenhouse) return feedSearch.trim();
    const bits = [feedSearch.trim(), filterVariety.trim()].filter(Boolean);
    return bits.join(" ").trim();
  })();

  const feed = useServiceProvidersDirectory(
    {
      category,
      search: greenhouseDirectorySearch || undefined,
      crop:
        category === "GREENHOUSE" && filterCrop.trim()
          ? filterCrop.trim()
          : undefined,
      cityId:
        category === "GREENHOUSE" && filterCityId ? filterCityId : undefined,
      intent: category === "GREENHOUSE" && intent ? intent : undefined,
      supplyMode:
        category === "GREENHOUSE" && supplyMode ? supplyMode : undefined,
      plantKind: category === "GREENHOUSE" && plantKind ? plantKind : undefined,
      growingSystem:
        category === "GREENHOUSE" && growingSystem ? growingSystem : undefined,
      hasStock: category === "GREENHOUSE" && hasStock ? true : undefined,
      hasCapacity: category === "GREENHOUSE" && hasCapacity ? true : undefined,
      verified: isLab && labFilter === "verified" ? true : undefined,
      labTest:
        isLab && labFilter && labFilter !== "verified" ? labFilter : undefined,
      forceOriginal: isGreenhouse && forceOriginalSearch ? true : undefined,
    },
    true,
  );

  const items = feed.data ?? [];
  const mapHref = serviceMapPath(category);
  const requestHref = serviceRequestPath(category);
  const hasQuery = Boolean(
    feedSearch.trim() ||
    (category === "GREENHOUSE" &&
      (intent ||
        supplyMode ||
        filterCrop.trim() ||
        filterVariety.trim() ||
        filterQty.trim() ||
        filterDate.trim() ||
        filterCityId ||
        plantKind ||
        growingSystem ||
        hasStock ||
        hasCapacity)) ||
    (isLab && labFilter),
  );

  const { recent, addRecent, removeRecent, clearRecent } =
    useFeedRecentSearches(`service-${category}`);
  const suggestQ =
    (searchFocused ? debouncedSuggest : committedSearch).trim() ||
    debouncedSuggest.trim();
  const suggestEnabled = isGreenhouse && suggestQ.length >= 2;
  const suggestQuery = useServiceProviderSuggest(
    suggestQ,
    suggestEnabled,
    "GREENHOUSE",
    { forceOriginal: forceOriginalSearch },
  );

  const commitSearch = (
    term: string,
    options?: { forceOriginal?: boolean },
  ) => {
    const next = term.trim();
    setSearch(next);
    setCommittedSearch(next);
    setForceOriginalSearch(Boolean(options?.forceOriginal));
    setSearchFocused(false);
    if (next) addRecent(next);
  };

  useEffect(() => {
    if (!searchFocused || !isGreenhouse) return;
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
  }, [searchFocused, isGreenhouse]);

  const goToOpenRequest = (opts?: {
    intent?: string;
    supply?: string;
    crop?: string;
    variety?: string;
    quantity?: string;
    title?: string;
    windowFrom?: string;
    windowTo?: string;
  }) => {
    if (isGreenhouse && !opts?.intent) {
      const fromTab = greenhouseNeedParamsForTab(greenhouseTab);
      if (fromTab) {
        goToOpenRequest({
          ...opts,
          intent: fromTab.intent,
          supply: fromTab.supplyMode || undefined,
        });
        return;
      }
      // Auth before need sheet — after login, request page opens the picker.
      const href = serviceRequestPath(category, {
        crop: opts?.crop ?? (filterCrop.trim() || undefined),
        variety: opts?.variety ?? (filterVariety.trim() || undefined),
        quantity: opts?.quantity ?? (filterQty.trim() || undefined),
        title:
          opts?.title ??
          (committedSearch.trim() || filterCrop.trim() || undefined),
        windowFrom: opts?.windowFrom ?? (filterDate.trim() || undefined),
        windowTo: opts?.windowTo ?? (filterDate.trim() || undefined),
      });
      if (profileLoading) return;
      if (!isAuthenticated) {
        window.location.assign(withReturnQuery("/auth/signin", href));
        return;
      }
      setNeedSheetOpen(true);
      return;
    }
    const href = serviceRequestPath(category, {
      intent: opts?.intent,
      supply: opts?.supply,
      crop: opts?.crop ?? (filterCrop.trim() || undefined),
      variety: opts?.variety ?? (filterVariety.trim() || undefined),
      quantity: opts?.quantity ?? (filterQty.trim() || undefined),
      title:
        opts?.title ??
        (committedSearch.trim() || filterCrop.trim() || undefined),
      windowFrom: opts?.windowFrom ?? (filterDate.trim() || undefined),
      windowTo: opts?.windowTo ?? (filterDate.trim() || undefined),
    });
    if (profileLoading) return;
    if (!isAuthenticated) {
      window.location.assign(withReturnQuery("/auth/signin", href));
      return;
    }
    router.push(href);
  };

  const selectGreenhouseTab = (tab: GreenhouseTab) => {
    setGreenhouseTab(tab);
    if (tab === "nursery") {
      setIntent("BUY_INVENTORY");
      setSupplyMode("");
    } else if (tab === "capacity") {
      setIntent("RESERVE_CAPACITY");
      setSupplyMode("");
    } else if (tab === "space") {
      setIntent("RENT_SPACE");
      setSupplyMode("");
    } else {
      setIntent("");
      setSupplyMode("");
    }
  };

  const openGreenhouseFilterSheet = () => {
    setDraftCrop(filterCrop);
    setDraftVariety(filterVariety);
    setDraftQty(filterQty);
    setDraftDate(filterDate);
    setDraftProvinceId(filterProvinceId);
    setDraftCityId(filterCityId);
    setDraftPlantKind(plantKind);
    setDraftGrowingSystem(growingSystem);
    setDraftHasStock(hasStock);
    setDraftHasCapacity(hasCapacity);
    setFiltersOpen(true);
  };

  const applyGreenhouseFilters = () => {
    setFilterCrop(draftCrop);
    setFilterVariety(draftVariety);
    setFilterQty(draftQty);
    setFilterDate(draftDate);
    setFilterProvinceId(draftProvinceId);
    setFilterCityId(draftCityId);
    setPlantKind(draftPlantKind);
    setGrowingSystem(draftGrowingSystem);
    setHasStock(draftHasStock);
    setHasCapacity(draftHasCapacity);
    setFiltersOpen(false);
  };

  const clearGreenhouseFilters = () => {
    setSearch("");
    setCommittedSearch("");
    setForceOriginalSearch(false);
    setGreenhouseTab("all");
    setIntent("");
    setSupplyMode("");
    setFilterCrop("");
    setFilterVariety("");
    setFilterQty("");
    setFilterDate("");
    setFilterProvinceId(undefined);
    setFilterCityId(undefined);
    setPlantKind("");
    setGrowingSystem("");
    setHasStock(false);
    setHasCapacity(false);
    setDraftCrop("");
    setDraftVariety("");
    setDraftQty("");
    setDraftDate("");
    setDraftProvinceId(undefined);
    setDraftCityId(undefined);
    setDraftPlantKind("");
    setDraftGrowingSystem("");
    setDraftHasStock(false);
    setDraftHasCapacity(false);
    setFiltersOpen(false);
  };

  return (
    <div
      className="mx-auto flex min-h-dvh w-full max-w-md flex-col bg-[#f7f8f6] pb-28 text-[#1a1c1a]"
      dir="rtl"
    >
      <MobileFixedPageHeader
        title={config.labelFa}
        onBack={goBack}
        centerTitle
        borderClassName="border-[#e5eae6]"
        className="bg-[#f7f8f6] shadow-sm"
        right={
          isGreenhouse ? (
            <button
              type="button"
              onClick={openGreenhouseFilterSheet}
              className={cn(
                "relative flex size-9 items-center justify-center rounded-full transition active:scale-95",
                greenhouseFiltersActive
                  ? "bg-primary/10 text-primary hover:bg-primary/15"
                  : "text-[#1a1c1a] hover:bg-black/4",
              )}
              aria-label="فیلترها"
            >
              <SlidersHorizontal className="size-4.5" />
              {greenhouseFilterCount > 0 ? (
                <span className="absolute left-0.5 top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-primary px-1 text-[9px] font-bold text-primary-foreground ring-2 ring-[#f7f8f6]">
                  {fa(greenhouseFilterCount)}
                </span>
              ) : null}
            </button>
          ) : isLab ? (
            <button
              type="button"
              onClick={() => setFiltersOpen((open) => !open)}
              className={cn(
                "relative flex size-9 items-center justify-center rounded-full transition active:scale-95",
                filtersOpen || Boolean(labFilter)
                  ? "bg-primary/10 text-primary hover:bg-primary/15"
                  : "text-[#1a1c1a] hover:bg-black/4",
              )}
              aria-label="فیلتر آزمایشگاه"
              aria-pressed={filtersOpen}
            >
              <SlidersHorizontal className="size-4.5" />
              {labFilter ? (
                <span className="absolute left-0.5 top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-primary px-1 text-[9px] font-bold text-primary-foreground ring-2 ring-[#f7f8f6]">
                  ۱
                </span>
              ) : null}
            </button>
          ) : (
            <Link
              href={mapHref}
              className="flex size-9 items-center justify-center rounded-full text-[#1a1c1a] transition hover:bg-black/4 active:scale-95"
              aria-label="نمایش روی نقشه"
              title="نمایش روی نقشه"
            >
              <MapIcon className="size-4" />
            </Link>
          )
        }
      />

      <div className={cn(MOBILE_FIXED_HEADER_PT, "flex-1")}>
        <div className="border-b border-[#e5eae6] bg-[#f7f8f6] px-4 pb-2.5">
          <div className="relative" ref={searchWrapRef}>
            <Search className="pointer-events-none absolute right-3.5 top-1/2 size-4 -translate-y-1/2 text-[#8a928a]" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              onFocus={() => {
                if (isGreenhouse) setSearchFocused(true);
              }}
              onKeyDown={(e) => {
                if (!isGreenhouse) return;
                if (e.key === "Enter") {
                  e.preventDefault();
                  commitSearch(search);
                }
                if (e.key === "Escape") setSearchFocused(false);
              }}
              enterKeyHint={isGreenhouse ? "search" : undefined}
              placeholder={
                isGreenhouse
                  ? "جستجوی گلخانه، نشا یا رقم…"
                  : isLab
                    ? "جستجوی نام آزمایشگاه، شهر یا استان..."
                    : "جستجوی نام خدمات‌دهنده..."
              }
              className="h-11 rounded-2xl border-0 bg-white pr-10 pl-10 text-[13px] text-[#1a1c1a] shadow-[0_1px_2px_rgba(26,28,26,0.04)] ring-1 ring-[#e5eae6] transition placeholder:text-[#9aa19a] focus-visible:ring-2 focus-visible:ring-primary/25"
            />
            {search ? (
              <button
                type="button"
                onClick={() => {
                  setSearch("");
                  if (isGreenhouse) setCommittedSearch("");
                }}
                className="absolute left-2.5 top-1/2 flex size-7 -translate-y-1/2 items-center justify-center rounded-full text-[#8a928a] transition hover:bg-[#f4f4f0] hover:text-[#1a1c1a]"
                aria-label="پاک کردن جستجو"
              >
                <X className="size-3.5" />
              </button>
            ) : null}
            {isGreenhouse ? (
              <FeedSearchSuggestPanel
                open={searchFocused}
                query={search}
                loading={suggestQuery.isFetching}
                recent={recent}
                listingsLabel="نشاهای هم‌خوان"
                entitiesLabel="گلخانه‌ها"
                seeAllLabel={`همه گلخانه‌های «{q}»`}
                listings={(suggestQuery.data?.offerings ?? []).map((item) => ({
                  id: item.id,
                  href: serviceProviderPublicPath(item.provider.slug),
                  title: item.title,
                  subtitle: item.provider.name,
                  priceLabel: item.priceLabel ?? item.metaLabel,
                }))}
                entities={(suggestQuery.data?.providers ?? []).map((item) => ({
                  id: item.id,
                  href: serviceProviderPublicPath(item.slug),
                  title: item.name,
                  subtitle: item.cityName,
                  imageUrl: item.logoUrl,
                }))}
                onCommitQuery={commitSearch}
                onRemoveRecent={removeRecent}
                onClearRecent={clearRecent}
              />
            ) : null}
          </div>
          {isGreenhouse && suggestQuery.data?.correction ? (
            <div className="pt-2">
              <SearchCorrectionStrip
                correction={suggestQuery.data.correction}
                onSearchSuggestion={(term) => {
                  commitSearch(term);
                }}
                onSearchOriginal={() => {
                  commitSearch(search || committedSearch, {
                    forceOriginal: true,
                  });
                }}
              />
            </div>
          ) : null}
        </div>

        {isGreenhouse ? (
          <div className="flex items-center gap-0.5 overflow-x-auto border-b border-[#e5eae6] bg-[#f7f8f6] px-2 scrollbar-none">
            {GREENHOUSE_TABS.map((tab) => {
              const active = greenhouseTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => selectGreenhouseTab(tab.id)}
                  className={cn(
                    "-mb-px shrink-0 px-3.5 py-2.5 text-[12px] transition",
                    active
                      ? "border-b-2 border-primary font-bold text-primary"
                      : "border-b-2 border-transparent font-medium text-[#6e7a6f] hover:text-[#1a1c1a]",
                  )}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        ) : null}

        {isLab && filtersOpen ? (
          <div className="flex gap-1.5 overflow-x-auto px-4 pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            {LAB_FILTERS.map((item) => {
              const active = labFilter === item.id;
              return (
                <button
                  key={item.id || "all"}
                  type="button"
                  onClick={() => setLabFilter(item.id)}
                  className={cn(
                    "h-9 shrink-0 rounded-full px-3 text-[12px] font-semibold transition active:scale-95",
                    active
                      ? "bg-[#004f28] text-white shadow-sm"
                      : "bg-white text-[#1a1c1a] shadow-[0_1px_4px_rgba(0,0,0,0.04)]",
                  )}
                >
                  {item.label}
                </button>
              );
            })}
          </div>
        ) : null}

        {isGreenhouse && greenhouseFiltersActive ? (
          <div className="flex items-center gap-2 overflow-x-auto border-b border-[#e5eae6]/70 bg-white/80 px-4 py-2 scrollbar-none">
            {greenhouseTab !== "all" ? (
              <button
                type="button"
                onClick={() => selectGreenhouseTab("all")}
                className="inline-flex shrink-0 items-center gap-1 rounded-full bg-primary/8 px-2.5 py-1 text-[10px] font-semibold text-primary transition hover:bg-primary/12"
              >
                {GREENHOUSE_TABS.find((tab) => tab.id === greenhouseTab)?.label}
                <X className="size-3 opacity-70" />
              </button>
            ) : null}
            {filterCrop.trim() ? (
              <span className="shrink-0 rounded-full bg-primary/8 px-2.5 py-1 text-[10px] font-semibold text-primary">
                {filterCrop.trim()}
              </span>
            ) : null}
            {filterVariety.trim() ? (
              <span className="shrink-0 rounded-full bg-primary/8 px-2.5 py-1 text-[10px] font-semibold text-primary">
                {filterVariety.trim()}
              </span>
            ) : null}
            {filterQty.trim() ? (
              <span className="shrink-0 rounded-full bg-primary/8 px-2.5 py-1 text-[10px] font-semibold text-primary">
                {filterQty.trim()} عدد
              </span>
            ) : null}
            {filterDate.trim() ? (
              <span className="shrink-0 rounded-full bg-primary/8 px-2.5 py-1 text-[10px] font-semibold text-primary">
                تاریخ
              </span>
            ) : null}
            {filterCityId ? (
              <span className="shrink-0 rounded-full bg-primary/8 px-2.5 py-1 text-[10px] font-semibold text-primary">
                شهر مقصد
              </span>
            ) : null}
            {plantKind ? (
              <span className="shrink-0 rounded-full bg-primary/8 px-2.5 py-1 text-[10px] font-semibold text-primary">
                {plantKind === "SEEDLING"
                  ? "نشا"
                  : plantKind === "SAPLING"
                    ? "نهال"
                    : "بوته"}
              </span>
            ) : null}
            {growingSystem ? (
              <span className="shrink-0 rounded-full bg-primary/8 px-2.5 py-1 text-[10px] font-semibold text-primary">
                سامانه کشت
              </span>
            ) : null}
            {hasStock ? (
              <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-primary/8 px-2.5 py-1 text-[10px] font-semibold text-primary">
                <Package className="size-3" />
                نشای آماده
              </span>
            ) : null}
            {hasCapacity ? (
              <span className="shrink-0 rounded-full bg-primary/8 px-2.5 py-1 text-[10px] font-semibold text-primary">
                قابل سفارش
              </span>
            ) : null}
            <button
              type="button"
              onClick={clearGreenhouseFilters}
              className="mr-auto shrink-0 text-[10px] font-semibold text-[#6e7a6f] transition hover:text-primary"
            >
              پاک کردن
            </button>
          </div>
        ) : null}

        <main>
          {feed.isLoading ? (
            <div className="divide-y divide-[#e5eae6] bg-white">
              {Array.from({ length: isGreenhouse ? 3 : 4 }).map((_, index) => (
                <div key={index} className="px-4 py-4">
                  <div className={cn("flex gap-3", isGreenhouse && "mb-3.5")}>
                    <Skeleton className="size-14 shrink-0 rounded-2xl" />
                    <div className="min-w-0 flex-1 space-y-2 pt-1">
                      <Skeleton className="h-4 w-36 rounded-md" />
                      <Skeleton className="h-3 w-24 rounded-md" />
                      <Skeleton className="h-3 w-32 rounded-md" />
                    </div>
                  </div>
                  {isGreenhouse ? (
                    <div className="grid grid-cols-3 gap-2">
                      {Array.from({ length: 3 }).map((__, j) => (
                        <div key={j} className="min-w-0 space-y-1.5">
                          <Skeleton className="aspect-4/3 rounded-xl" />
                          <Skeleton className="mx-auto h-3 w-16 rounded" />
                          <Skeleton className="mx-auto h-2.5 w-12 rounded" />
                        </div>
                      ))}
                    </div>
                  ) : null}
                </div>
              ))}
            </div>
          ) : null}

          {!feed.isLoading && items.length === 0 ? (
            <div className="mx-4 mt-8 rounded-2xl bg-white px-6 py-12 text-center shadow-[0_1px_2px_rgba(26,28,26,0.04)] ring-1 ring-[#e5eae6]">
              <div className="mx-auto flex size-14 items-center justify-center rounded-2xl bg-[#f4f4f0]">
                <UserRound className="size-7 text-[#bdcabc]" />
              </div>
              <p className="mt-4 text-sm font-bold">
                {hasQuery
                  ? isGreenhouse
                    ? "گلخانه‌ای با این نام یا نشا پیدا نشد"
                    : "نتیجه‌ای پیدا نشد"
                  : "هنوز خدمات‌دهنده‌ای ثبت نشده"}
              </p>
              <p className="mt-1.5 text-xs leading-5 text-[#6e7a6f]">
                {hasQuery
                  ? isGreenhouse
                    ? "فیلتر یا عبارت دیگری را امتحان کنید"
                    : "عبارت دیگری را امتحان کنید"
                  : `می‌توانید درخواست ${config.shortLabelFa} ثبت کنید تا ارائه‌دهندگان به شما پیشنهاد دهند`}
              </p>
              {hasQuery && isGreenhouse ? (
                <Button
                  variant="outline"
                  className="mt-5 rounded-xl"
                  onClick={clearGreenhouseFilters}
                >
                  پاک کردن فیلترها
                </Button>
              ) : hasQuery ? (
                <Button
                  variant="outline"
                  className="mt-5 rounded-xl"
                  onClick={() => {
                    setSearch("");
                    setLabFilter("");
                  }}
                >
                  پاک کردن جستجو
                </Button>
              ) : (
                <Button
                  className="mt-5 rounded-xl bg-[#006a37] hover:bg-[#005229]"
                  onClick={() => goToOpenRequest()}
                >
                  {requestCopy.cta}
                </Button>
              )}
            </div>
          ) : null}

          {!feed.isLoading && items.length > 0 && isGreenhouse ? (
            <p className="px-4 py-2.5 pt-6 text-[11px] font-medium text-[#6e7a6f]">
              {fa(items.length)} گلخانه
            </p>
          ) : null}

          {!feed.isLoading && items.length > 0 ? (
            <div className="divide-y divide-[#e5eae6] bg-white pb-2">
              {items.map((item, index) => (
                <div key={item.id}>
                  {isGreenhouse ? (
                    <GreenhouseVendorCard
                      provider={item}
                      tab={greenhouseTab}
                      search={committedSearch}
                      aboveFold={index === 0}
                    />
                  ) : (
                    <ServiceProviderCard
                      category={category}
                      provider={item}
                      aboveFold={index === 0}
                    />
                  )}
                  {index === 0 ? (
                    <ServiceRequestBanner
                      title={requestCopy.title}
                      body={requestCopy.body}
                      cta={requestCopy.cta}
                      onRequest={goToOpenRequest}
                    />
                  ) : null}
                </div>
              ))}
            </div>
          ) : null}
        </main>
      </div>

      {!isGreenhouse && items.length > 0 ? (
        <div className="pointer-events-none fixed inset-x-0 bottom-6 z-20 flex justify-center">
          <Link
            href={mapHref}
            className="pointer-events-auto flex items-center gap-2 rounded-full bg-[#1a1c1a] px-5 py-2.5 text-[13px] font-semibold text-white shadow-lg shadow-black/20 transition active:scale-95"
          >
            <MapIcon className="size-4" />
            نمایش روی نقشه
          </Link>
        </div>
      ) : null}

      {isGreenhouse ? (
        <BottomActionSheet
          open={filtersOpen}
          onOpenChange={setFiltersOpen}
          title="فیلتر گلخانه‌ها"
          description="مرتب‌سازی و محدود کردن نتایج جستجو"
          showCloseButton
        >
          <div className="space-y-2.5 text-right">
            <p className="text-[13px] font-semibold text-foreground">
              گونه و رقم
            </p>
            <div className="grid grid-cols-2 gap-2">
              <Input
                value={draftCrop}
                onChange={(event) => setDraftCrop(event.target.value)}
                placeholder="گونه (مثلاً خیار)"
                className="h-10 rounded-2xl bg-[#f7f8f6] text-[12px] ring-1 ring-[#e5eae6]"
              />
              <Input
                value={draftVariety}
                onChange={(event) => setDraftVariety(event.target.value)}
                placeholder="رقم / واریته"
                className="h-10 rounded-2xl bg-[#f7f8f6] text-[12px] ring-1 ring-[#e5eae6]"
              />
              <Input
                value={draftQty}
                onChange={(event) => setDraftQty(event.target.value)}
                inputMode="decimal"
                placeholder="تعداد"
                className="h-10 rounded-2xl bg-[#f7f8f6] text-[12px] ring-1 ring-[#e5eae6]"
              />
              <Input
                value={draftDate}
                onChange={(event) => setDraftDate(event.target.value)}
                type="date"
                className="h-10 rounded-2xl bg-[#f7f8f6] text-[12px] ring-1 ring-[#e5eae6]"
              />
            </div>
          </div>

          <SupplyDeliveryLocationField
            label="شهر مقصد"
            placeholder="استان و شهر مقصد"
            cityId={draftCityId}
            provinceId={draftProvinceId}
            onProvinceChange={setDraftProvinceId}
            onCityChange={setDraftCityId}
          />

          <div className="space-y-2.5 text-right">
            <p className="text-[13px] font-semibold text-foreground">
              گزینه‌ها
            </p>
            <div className="grid grid-cols-2 gap-2">
              <select
                value={draftPlantKind}
                onChange={(event) =>
                  setDraftPlantKind(event.target.value as typeof draftPlantKind)
                }
                className="h-10 w-full rounded-2xl bg-[#f7f8f6] px-2 text-[12px] ring-1 ring-[#e5eae6]"
              >
                <option value="">نوع گیاه</option>
                <option value="SEEDLING">نشا</option>
                <option value="SAPLING">نهال</option>
                <option value="POTTED_PLANT">بوته</option>
              </select>
              <select
                value={draftGrowingSystem}
                onChange={(event) =>
                  setDraftGrowingSystem(
                    event.target.value as typeof draftGrowingSystem,
                  )
                }
                className="h-10 w-full rounded-2xl bg-[#f7f8f6] px-2 text-[12px] ring-1 ring-[#e5eae6]"
              >
                <option value="">سامانه کشت</option>
                <option value="SOIL">خاکی</option>
                <option value="HYDROPONIC">هیدروپونیک</option>
                <option value="SOILLESS">بدون خاک</option>
                <option value="NFT">NFT</option>
                <option value="POT">گلدانی</option>
              </select>
            </div>
            <button
              type="button"
              onClick={() => setDraftHasStock((value) => !value)}
              className={cn(
                "flex w-full items-center justify-between gap-3 rounded-2xl border px-3.5 py-3.5 text-sm font-medium transition active:scale-[0.99]",
                draftHasStock
                  ? "border-primary/35 bg-primary/5 text-foreground"
                  : "border-border bg-background text-muted-foreground",
              )}
            >
              <span className="inline-flex items-center gap-2.5">
                <span
                  className={cn(
                    "flex size-8 shrink-0 items-center justify-center rounded-xl",
                    draftHasStock ? "bg-primary/10" : "bg-muted",
                  )}
                >
                  <Package className="size-4 text-primary" />
                </span>
                <span className="text-right">فقط نشای آماده</span>
              </span>
              <span
                dir="ltr"
                className={cn(
                  "relative h-5 w-9 shrink-0 rounded-full transition",
                  draftHasStock ? "bg-primary" : "bg-muted",
                )}
              >
                <span
                  className={cn(
                    "absolute top-0.5 left-0.5 size-4 rounded-full bg-white shadow transition",
                    draftHasStock && "translate-x-4",
                  )}
                />
              </span>
            </button>

            <button
              type="button"
              onClick={() => setDraftHasCapacity((value) => !value)}
              className={cn(
                "flex w-full items-center justify-between gap-3 rounded-2xl border px-3.5 py-3.5 text-sm font-medium transition active:scale-[0.99]",
                draftHasCapacity
                  ? "border-primary/35 bg-primary/5 text-foreground"
                  : "border-border bg-background text-muted-foreground",
              )}
            >
              <span className="inline-flex items-center gap-2.5">
                <span
                  className={cn(
                    "flex size-8 shrink-0 items-center justify-center rounded-xl",
                    draftHasCapacity ? "bg-primary/10" : "bg-muted",
                  )}
                >
                  <BadgeCheck className="size-4 text-primary" />
                </span>
                <span className="text-right">فقط قابل سفارش</span>
              </span>
              <span
                dir="ltr"
                className={cn(
                  "relative h-5 w-9 shrink-0 rounded-full transition",
                  draftHasCapacity ? "bg-primary" : "bg-muted",
                )}
              >
                <span
                  className={cn(
                    "absolute top-0.5 left-0.5 size-4 rounded-full bg-white shadow transition",
                    draftHasCapacity && "translate-x-4",
                  )}
                />
              </span>
            </button>
          </div>

          <div className="flex gap-2.5 pt-1" dir="rtl">
            <button
              type="button"
              onClick={applyGreenhouseFilters}
              className="flex-[1.4] rounded-xl bg-primary py-3 text-sm font-semibold text-primary-foreground transition hover:bg-primary/90 active:scale-[0.99]"
            >
              اعمال فیلتر
            </button>
            <button
              type="button"
              onClick={clearGreenhouseFilters}
              className="flex-1 rounded-xl border border-border py-3 text-sm font-semibold text-muted-foreground transition hover:bg-muted/50 active:scale-[0.99]"
            >
              پاک کردن
            </button>
          </div>
        </BottomActionSheet>
      ) : null}

      {isGreenhouse ? (
        <GreenhouseRequestTypeSheet
          open={needSheetOpen}
          onOpenChange={setNeedSheetOpen}
          onPick={({ intent, supplyMode }) => {
            goToOpenRequest({
              intent,
              supply: supplyMode || undefined,
            });
          }}
        />
      ) : null}
    </div>
  );
};

const ServiceRequestBanner = ({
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
    <div className="pointer-events-none absolute -left-12 -top-12 size-36 rounded-full bg-emerald-400/20 blur-2xl" />
    <div className="pointer-events-none absolute -bottom-10 -right-10 size-32 rounded-full bg-emerald-300/15 blur-xl" />

    <div className="relative min-w-0">
      <h2 className="text-[15px] font-extrabold leading-7">{title}</h2>
      <p className="mt-2 text-[12px] leading-6 text-white/85">{body}</p>
    </div>

    <button
      type="button"
      onClick={onRequest}
      className="relative mt-4 flex h-10 w-full items-center justify-center rounded-xl bg-white text-[13px] font-bold text-[#00532b] shadow-md transition hover:bg-emerald-50 active:scale-[0.98]"
    >
      {cta}
    </button>
  </section>
);

const ServiceProviderCard = ({
  provider,
  category,
  aboveFold = false,
}: {
  provider: ServiceProviderPublic;
  category: ServiceCategoryPhase0;
  aboveFold?: boolean;
}) => {
  const config = SERVICE_CATEGORY_CONFIG[category];
  const name = provider.displayName?.trim() || provider.name;
  const avatarUrl = resolveStorageUrl(provider.logoUrl ?? provider.coverUrl);
  const location = [provider.cityName, provider.provinceName]
    .filter(Boolean)
    .join("، ");
  const years =
    provider.yearsOfExperience != null
      ? Number(provider.yearsOfExperience)
      : null;
  const trustLevel = provider.trustLevel ?? 0;
  const isVerified = trustLevel >= 2;
  const description = provider.description?.trim() || null;

  return (
    <Link
      href={serviceProviderPublicPath(provider.slug)}
      className="group block bg-white px-4 py-4 transition active:bg-[#f7f8f6]"
    >
      <div className="flex items-start gap-3">
        <div
          className={cn(
            "relative size-14 shrink-0 overflow-hidden rounded-2xl bg-[#f4f4f0]",
            isVerified ? "ring-2 ring-primary/25" : "ring-1 ring-[#e5eae6]",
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

                {isVerified ? (
                  <BadgeCheck
                    className="size-4 shrink-0 text-primary"
                    aria-label="تأیید شده"
                  />
                ) : null}
              </div>

              <div className="mt-1 flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-[11px] leading-4 text-[#6e7a6f]">
                {location ? (
                  <span className="inline-flex min-w-0 items-center gap-0.5">
                    <MapPin className="size-3.5 shrink-0 opacity-70" />
                    <span className="truncate">{location}</span>
                  </span>
                ) : null}
                {years != null && Number.isFinite(years) ? (
                  <>
                    {location ? (
                      <span className="text-[#c5cbc5]">·</span>
                    ) : null}
                    <span className="inline-flex items-center gap-0.5 tabular-nums">
                      <Clock3 className="size-3.5 shrink-0 opacity-70" />
                      {fa(years)} سال سابقه
                    </span>
                  </>
                ) : null}
              </div>

              {provider.greenhouseCard?.stockLine ? (
                <p className="mt-1 text-[12px] font-medium text-emerald-800">
                  {provider.greenhouseCard.stockLine}
                </p>
              ) : null}
              {provider.greenhouseCard?.capacityLine ? (
                <p className="text-[12px] text-[#3d4a3e]">
                  سفارش تولید: {provider.greenhouseCard.capacityLine}
                </p>
              ) : null}
              {provider.greenhouseCard?.spaceLine ? (
                <p className="text-[12px] text-[#3d4a3e]">
                  {provider.greenhouseCard.spaceLine}
                </p>
              ) : null}

              {description ? (
                <p className="mt-1.5 line-clamp-2 text-[12px] leading-5 text-[#6e7a6f]">
                  {description}
                </p>
              ) : (
                <p className="mt-1.5 text-[12px] leading-5 text-[#8a928a]">
                  خدمات {config.shortLabelFa}
                </p>
              )}
            </div>

            <ChevronLeft className="mt-1 size-4 shrink-0 text-[#c5cbc5] transition group-hover:text-primary" />
          </div>
        </div>
      </div>
    </Link>
  );
};

type GreenhouseOffering = NonNullable<
  NonNullable<ServiceProviderPublic["greenhouseCard"]>["offerings"]
>[number];

const nurseryUnitFa = (unit: string) =>
  unit === "TRAY"
    ? "سینی"
    : unit === "POT"
      ? "گلدان"
      : unit === "M2"
        ? "متر مربع"
        : "نشا";

const offeringTitle = (item: GreenhouseOffering) => {
  if (item.kind === "SPACE") return item.crop?.trim() || "اجاره فضای گلخانه";
  return [item.crop, item.variety].filter(Boolean).join(" ") || "نشا";
};

const offeringBadge = (item: GreenhouseOffering) => {
  if (item.kind === "SEED") return "قابل سفارش";
  if (item.kind === "SPACE") return "اجاره فضای گلخانه";
  if (item.kind === "CAPACITY") return "سفارش تولید نشا";
  if (item.kind === "STOCK") return "آماده تحویل";
  if (item.cellsPerTray) return `${fa(item.cellsPerTray)} سلولی`;
  return null;
};

const visibleOfferings = (
  provider: ServiceProviderPublic,
  tab: GreenhouseTab,
) => {
  const all = provider.greenhouseCard?.offerings ?? [];
  const prefer =
    tab === "capacity"
      ? "CAPACITY"
      : tab === "space"
        ? "SPACE"
        : tab === "seed"
          ? "SEED"
          : tab === "nursery"
            ? "STOCK"
            : null;
  const ranked = prefer
    ? [...all].sort(
        (a, b) => Number(b.kind === prefer) - Number(a.kind === prefer),
      )
    : all;
  return ranked.slice(0, 3);
};

const GreenhouseVendorCard = ({
  provider,
  tab,
  search = "",
  aboveFold = false,
}: {
  provider: ServiceProviderPublic;
  tab: GreenhouseTab;
  search?: string;
  aboveFold?: boolean;
}) => {
  const name = provider.displayName?.trim() || provider.name;
  const avatarUrl = resolveStorageUrl(provider.logoUrl ?? provider.coverUrl);
  const location = [provider.cityName, provider.provinceName]
    .filter(Boolean)
    .join("، ");
  const verified = (provider.trustLevel ?? 0) >= 2;
  const offerings = visibleOfferings(provider, tab);
  const count = provider.greenhouseCard?.offeringCount ?? offerings.length;
  const remaining = Math.max(0, count - offerings.length);
  const profileHref = serviceProviderPublicPath(provider.slug);
  const matchedTitles = (
    provider.matchedListingTitles ??
    provider.greenhouseCard?.matchedTitles ??
    []
  )
    .map((title) => title.trim())
    .filter(Boolean)
    .slice(0, 2);
  const matchChip =
    search.trim() && matchedTitles.length > 0
      ? `شامل: ${matchedTitles.join("، ")}`
      : null;

  return (
    <article className="group block bg-white px-4 py-4 transition active:bg-[#f7f8f6]">
      <Link href={profileHref} className="mb-3.5 flex items-start gap-3">
        <div
          className={cn(
            "relative size-14 shrink-0 overflow-hidden rounded-2xl bg-[#f4f4f0]",
            verified ? "ring-2 ring-primary/25" : "ring-1 ring-[#e5eae6]",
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
                {verified ? (
                  <span className="inline-flex shrink-0 items-center gap-0.5 rounded-full bg-primary/10 px-2 py-0.5 text-[10px] font-bold text-primary">
                    <BadgeCheck className="size-3" />
                    هویت تأیید شده
                  </span>
                ) : null}
              </div>

              <div className="mt-1 flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-[11px] leading-4 text-[#6e7a6f]">
                {location ? (
                  <span className="inline-flex min-w-0 items-center gap-0.5">
                    <MapPin className="size-3.5 shrink-0 opacity-70" />
                    <span className="truncate">{location}</span>
                  </span>
                ) : null}
                {count > 0 ? (
                  <>
                    {location ? (
                      <span className="text-[#c5cbc5]">·</span>
                    ) : null}
                    <span className="inline-flex items-center gap-0.5 tabular-nums">
                      <Package className="size-3.5 shrink-0 opacity-70" />
                      {fa(count)} عرضه
                    </span>
                  </>
                ) : null}
              </div>

              {matchChip ? (
                <p className="mt-1 inline-flex max-w-full items-center rounded-full bg-primary/8 px-2 py-0.5 text-[10px] font-semibold text-primary">
                  <span className="truncate">{matchChip}</span>
                </p>
              ) : null}
            </div>
            <ChevronLeft className="mt-1 size-4 shrink-0 text-[#c5cbc5] transition group-hover:text-primary" />
          </div>
        </div>
      </Link>

      {offerings.length > 0 ? (
        <div className="grid grid-cols-3 items-stretch gap-2">
          {offerings.map((item, index) => {
            const title = offeringTitle(item);
            const badge = offeringBadge(item);
            const isLast = index === offerings.length - 1;
            const showPlus = isLast && remaining > 0;
            const offeringIntent =
              item.kind === "SPACE"
                ? "RENT_SPACE"
                : item.kind === "CAPACITY"
                  ? "RESERVE_CAPACITY"
                  : "BUY_INVENTORY";
            const href = showPlus
              ? profileHref
              : serviceRequestPath("GREENHOUSE", {
                  targetServiceProfileId: provider.id,
                  intent: offeringIntent,
                  crop: item.crop,
                  variety: item.variety,
                  unit: item.unit,
                  inventoryId: item.source === "inventory" ? item.id : null,
                  capacityId: item.source === "pool" ? item.id : null,
                  stock: item.kind === "STOCK",
                  supply: item.kind === "SEED" ? "SEED_TO_SEEDLING" : null,
                });
            const priceLabel =
              item.priceAmount != null
                ? formatGreenhousePrice(item.priceAmount, item.unit, "توافقی")
                : item.kind === "CAPACITY" || item.kind === "SPACE"
                  ? "استعلام قیمت"
                  : "توافقی";
            const metaLine =
              item.kind === "SPACE"
                ? `فضای قابل اجاره: ${fa(item.available)} متر`
                : item.kind === "CAPACITY"
                  ? `ظرفیت تولید: ${fa(item.available)} ${nurseryUnitFa(item.unit)}`
                  : `${fa(item.available)} ${nurseryUnitFa(item.unit)}`;

            return (
              <Link
                key={`${item.source}-${item.id}`}
                href={href}
                className="flex min-w-0 flex-col overflow-hidden rounded-xl transition hover:opacity-95 active:scale-[0.99]"
                onClick={(event) => event.stopPropagation()}
              >
                <div className="relative aspect-4/3 overflow-hidden rounded-xl bg-[#f4f4f0] ring-1 ring-[#e5eae6]/80">
                  <Image
                    src={greenhousePhotoForCrop(title)}
                    alt=""
                    fill
                    className="object-cover transition duration-500 group-hover:scale-[1.04]"
                  />
                  {showPlus ? (
                    <div className="absolute inset-0 flex items-center justify-center bg-[#1a1c1a]/55 backdrop-blur-[1px]">
                      <span className="text-[16px] font-black tabular-nums text-white">
                        +{fa(remaining)}
                      </span>
                    </div>
                  ) : badge ? (
                    <span className="absolute bottom-1.5 right-1.5 rounded-md bg-black/55 px-1.5 py-0.5 text-[9px] font-semibold text-white">
                      {badge}
                    </span>
                  ) : null}
                </div>
                <div className="min-w-0 space-y-0.5 overflow-hidden px-1.5 pt-1.5 text-right">
                  <p className="truncate text-[10px] font-extrabold leading-4 tabular-nums text-primary">
                    {priceLabel}
                  </p>
                  <p className="line-clamp-1 overflow-hidden break-words text-[11px] font-semibold leading-4 text-[#1a1c1a] [overflow-wrap:anywhere]">
                    {title}
                  </p>
                  <p className="line-clamp-1 truncate text-[10px] font-medium leading-4 text-[#6f7a6e]">
                    {metaLine}
                  </p>
                </div>
              </Link>
            );
          })}
        </div>
      ) : (
        <Link
          href={profileHref}
          className="flex items-center justify-center gap-2 rounded-xl border border-dashed border-[#e5eae6] bg-[#fafbfa] py-5"
        >
          <Package className="size-4 text-[#bdcabc]" />
          <span className="text-[11px] font-medium text-[#6e7a6f]">
            بدون عرضه
          </span>
        </Link>
      )}
    </article>
  );
};

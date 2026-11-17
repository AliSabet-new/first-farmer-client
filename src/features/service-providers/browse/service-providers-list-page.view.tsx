"use client";

import { useState } from "react";
import { Image } from "@/components/app-image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  BadgeCheck,
  ChevronLeft,
  CircleHelp,
  Clock3,
  Map as MapIcon,
  MapPin,
  Plus,
  Search,
  SlidersHorizontal,
  UserRound,
  X,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import {
  MOBILE_FIXED_HEADER_PT,
  MobileFixedPageHeader,
} from "@/components/mobile-fixed-page-header.view";
import { useNavigateBack } from "@/hooks/use-navigate-back";
import { useServiceProvidersDirectory } from "@/features/service-providers/api/use-service-providers.api";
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
import { profileInitials, resolveStorageUrl } from "@/features/profile/profile.utils";
import { useDebounce } from "@/hooks/use-debounce";
import { useIsAuthenticated } from "@/hooks/use-is-authenticated";
import { useProfile } from "@/features/profile/api/use-profile.api";
import { withReturnQuery } from "@/lib/auth-intent.utils";
import { greenhousePhotoForCrop } from "@/features/service-providers/browse/greenhouse-photos";
import { cn } from "@/lib/utils";

const fa = (n: number) => n.toLocaleString("fa-IR");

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
  { id: "all", label: "همه خدمات" },
  { id: "nursery", label: "نشا و نهال" },
  { id: "capacity", label: "ظرفیت تولید سفارشی" },
  { id: "space", label: "اجاره سالن و فضا" },
  { id: "seed", label: "خدمات بذر و تغذیه" },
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
    title: "نشا، ظرفیت خالی یا فضای گلخانه لازم دارید؟",
    body: "درخواست خود را ثبت کنید تا گلخانه‌داران معتبر اول‌کشاورز مناسب‌ترین پیشنهاد قیمت و تحویل را برای شما ارسال کنند.",
    cta: "ثبت رایگان درخواست استعلام",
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
  const [greenhouseTab, setGreenhouseTab] = useState<GreenhouseTab>("all");
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [intent, setIntent] = useState<"" | "BUY_INVENTORY" | "RESERVE_CAPACITY" | "RENT_SPACE">("");
  const [supplyMode, setSupplyMode] = useState<"" | "SEED_TO_SEEDLING">("");
  const [plantKind, setPlantKind] = useState<"" | "SEEDLING" | "SAPLING" | "POTTED_PLANT">("");
  const [growingSystem, setGrowingSystem] = useState<"" | "SOIL" | "HYDROPONIC" | "SOILLESS" | "NFT" | "POT">("");
  const [hasStock, setHasStock] = useState(false);
  const [hasCapacity, setHasCapacity] = useState(false);
  const [labFilter, setLabFilter] = useState<LabFilter>("");
  const isGreenhouse = category === "GREENHOUSE";
  const isLab = category === "LAB";
  const debouncedSearch = useDebounce(search, 350);

  const feed = useServiceProvidersDirectory(
    {
      category,
      search: debouncedSearch.trim() || undefined,
      intent: category === "GREENHOUSE" && intent ? intent : undefined,
      supplyMode: category === "GREENHOUSE" && supplyMode ? supplyMode : undefined,
      plantKind: category === "GREENHOUSE" && plantKind ? plantKind : undefined,
      growingSystem: category === "GREENHOUSE" && growingSystem ? growingSystem : undefined,
      hasStock: category === "GREENHOUSE" && hasStock ? true : undefined,
      hasCapacity: category === "GREENHOUSE" && hasCapacity ? true : undefined,
      verified: isLab && labFilter === "verified" ? true : undefined,
      labTest: isLab && labFilter && labFilter !== "verified" ? labFilter : undefined,
    },
    true,
  );

  const items = feed.data ?? [];
  const mapHref = serviceMapPath(category);
  const requestHref = serviceRequestPath(category);
  const hasQuery = Boolean(
    debouncedSearch.trim() ||
      (category === "GREENHOUSE" &&
        (intent || supplyMode || plantKind || growingSystem || hasStock || hasCapacity)) ||
      (isLab && labFilter),
  );

  const goToOpenRequest = () => {
    if (profileLoading) return;
    if (!isAuthenticated) {
      window.location.assign(withReturnQuery("/auth/signin", requestHref));
      return;
    }
    router.push(requestHref);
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
    } else if (tab === "seed") {
      setIntent("");
      setSupplyMode("SEED_TO_SEEDLING");
    } else {
      setIntent("");
      setSupplyMode("");
    }
  };

  return (
    <div
      className="mx-auto flex min-h-dvh w-full max-w-md flex-col bg-[#f7f8f6] pb-28 text-[#1a1c1a]"
      dir="rtl"
    >
      <MobileFixedPageHeader
        title={config.labelFa}
        subtitle={isGreenhouse ? "اول‌کشاورز • زنجیره تامین نهاده و تولید" : undefined}
        onBack={goBack}
        centerTitle={!isGreenhouse}
        borderClassName="border-slate-200/70"
        className="bg-[#f8fafc]/95 shadow-none"
        right={
          isGreenhouse ? (
            <button
              type="button"
              onClick={goToOpenRequest}
              className="flex size-9 items-center justify-center rounded-full border border-slate-200/80 bg-white text-slate-600 shadow-sm transition active:scale-95"
              aria-label="راهنمای استعلام"
            >
              <CircleHelp className="size-4" />
            </button>
          ) : isLab ? (
            <button
              type="button"
              onClick={() => setFiltersOpen((open) => !open)}
              className={cn(
                "flex size-9 items-center justify-center rounded-full transition active:scale-95",
                filtersOpen || labFilter ? "bg-[#004f28] text-white" : "text-[#1a1c1a] hover:bg-black/4",
              )}
              aria-label="فیلتر آزمایشگاه"
              aria-pressed={filtersOpen}
            >
              <SlidersHorizontal className="size-4" />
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
        footer={
          isGreenhouse ? (
            <div className="px-4 pb-2">
              <div className="relative">
                <Search className="pointer-events-none absolute right-3.5 top-1/2 size-5 -translate-y-1/2 text-slate-400" />
                <Input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="جستجوی نام گلخانه یا محصول، مثلاً گوجه یا نشا..."
                  className="h-12 rounded-2xl border-slate-200 bg-white pr-11 pl-12 text-sm shadow-sm placeholder:text-slate-400 focus-visible:border-[#006a37] focus-visible:ring-4 focus-visible:ring-emerald-500/10"
                />
                {search ? (
                  <button
                    type="button"
                    onClick={() => setSearch("")}
                    className="absolute left-11 top-1/2 flex size-7 -translate-y-1/2 items-center justify-center rounded-full text-slate-400"
                    aria-label="پاک کردن جستجو"
                  >
                    <X className="size-3.5" />
                  </button>
                ) : null}
                <button
                  type="button"
                  onClick={() => setFiltersOpen((open) => !open)}
                  className={cn(
                    "absolute left-2 top-1/2 flex size-8 -translate-y-1/2 items-center justify-center rounded-xl transition",
                    filtersOpen ? "bg-emerald-50 text-[#006a37]" : "bg-slate-100 text-slate-600",
                  )}
                  aria-label="فیلترهای پیشرفته"
                >
                  <SlidersHorizontal className="size-4" />
                </button>
              </div>
              <div className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 pt-2.5 text-xs font-semibold [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                {GREENHOUSE_TABS.map((tab) => {
                  const active = greenhouseTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => selectGreenhouseTab(tab.id)}
                      className={cn(
                        "flex shrink-0 items-center gap-1.5 rounded-xl px-3.5 py-2 transition active:scale-95",
                        active
                          ? "bg-[#006a37] text-white shadow-md shadow-[#006a37]/20"
                          : "border border-slate-200/90 bg-white text-slate-600",
                      )}
                    >
                      <span>{tab.label}</span>
                      {active ? (
                        <span className="rounded-full bg-white/20 px-1.5 py-0.5 text-[10px]">
                          {fa(items.length)}
                        </span>
                      ) : null}
                    </button>
                  );
                })}
              </div>
            </div>
          ) : null
        }
      />

      <div
        className={cn(
          isGreenhouse
            ? "pt-[calc(11.25rem+env(safe-area-inset-top))]"
            : MOBILE_FIXED_HEADER_PT,
          "flex-1",
        )}
      >
        {isGreenhouse ? null : (
        <div className="border-b border-[#e5eae6] bg-[#f7f8f6] px-4 pb-2.5">
          <div className="relative">
            <Search className="pointer-events-none absolute right-3.5 top-1/2 size-4 -translate-y-1/2 text-[#8a928a]" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={
                isLab ? "جستجوی نام آزمایشگاه، شهر یا استان..." : "جستجوی نام خدمات‌دهنده..."
              }
              className="h-11 rounded-2xl border-0 bg-white pr-10 pl-10 text-[13px] text-[#1a1c1a] shadow-[0_1px_2px_rgba(26,28,26,0.04)] ring-1 ring-[#e5eae6] transition placeholder:text-[#9aa19a] focus-visible:ring-2 focus-visible:ring-primary/25"
            />
            {search ? (
              <button
                type="button"
                onClick={() => setSearch("")}
                className="absolute left-2.5 top-1/2 flex size-7 -translate-y-1/2 items-center justify-center rounded-full text-[#8a928a] transition hover:bg-[#f4f4f0] hover:text-[#1a1c1a]"
                aria-label="پاک کردن جستجو"
              >
                <X className="size-3.5" />
              </button>
            ) : null}
          </div>
        </div>
        )}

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

        {isGreenhouse && filtersOpen ? (
          <div className="space-y-2 px-4 pb-2">
            <div className="grid grid-cols-2 gap-2">
              <select
                value={plantKind}
                onChange={(event) => setPlantKind(event.target.value as typeof plantKind)}
                className="h-10 w-full rounded-2xl bg-white px-2 text-[12px] ring-1 ring-[#e5eae6]"
              >
                <option value="">نوع گیاه</option>
                <option value="SEEDLING">نشا</option>
                <option value="SAPLING">نهال</option>
                <option value="POTTED_PLANT">بوته</option>
              </select>
              <select
                value={growingSystem}
                onChange={(event) => setGrowingSystem(event.target.value as typeof growingSystem)}
                className="h-10 w-full rounded-2xl bg-white px-2 text-[12px] ring-1 ring-[#e5eae6]"
              >
                <option value="">سامانه کشت</option>
                <option value="SOIL">خاکی</option>
                <option value="HYDROPONIC">هیدروپونیک</option>
                <option value="SOILLESS">بدون خاک</option>
                <option value="NFT">NFT</option>
                <option value="POT">گلدانی</option>
              </select>
            </div>
            <div className="flex items-center gap-4 text-[12px]">
              <label className="flex items-center gap-1.5">
                <input type="checkbox" checked={hasStock} onChange={(event) => setHasStock(event.target.checked)} />
                دارای موجودی نشا
              </label>
              <label className="flex items-center gap-1.5">
                <input type="checkbox" checked={hasCapacity} onChange={(event) => setHasCapacity(event.target.checked)} />
                دارای ظرفیت
              </label>
            </div>
          </div>
        ) : null}

        <main>
          {feed.isLoading ? (
            <div className="divide-y divide-[#e5eae6] bg-white">
              {Array.from({ length: 4 }).map((_, index) => (
                <div key={index} className="flex gap-3 px-4 py-4">
                  <Skeleton className="size-14 shrink-0 rounded-2xl" />
                  <div className="min-w-0 flex-1 space-y-2 py-1">
                    <Skeleton className="h-4 w-2/3 rounded" />
                    <Skeleton className="h-3 w-1/2 rounded" />
                    <Skeleton className="h-3 w-1/3 rounded" />
                  </div>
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
                {hasQuery ? "نتیجه‌ای پیدا نشد" : "هنوز خدمات‌دهنده‌ای ثبت نشده"}
              </p>
              <p className="mt-1.5 text-xs leading-5 text-[#6e7a6f]">
                {hasQuery
                  ? "عبارت دیگری را امتحان کنید"
                  : `می‌توانید درخواست ${config.shortLabelFa} ثبت کنید تا ارائه‌دهندگان به شما پیشنهاد دهند`}
              </p>
              {hasQuery ? (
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
                  onClick={goToOpenRequest}
                >
                  {requestCopy.cta}
                </Button>
              )}
            </div>
          ) : null}

          {!feed.isLoading && items.length > 0 ? (
            <div className={isGreenhouse ? "space-y-4 px-4 pb-4 pt-3" : "divide-y divide-[#e5eae6] bg-white pb-2"}>
              {items.map((item, index) => (
                <div key={item.id} className={isGreenhouse ? "space-y-4" : undefined}>
                  {isGreenhouse ? (
                    <GreenhouseVendorCard provider={item} tab={greenhouseTab} />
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
                      eyebrow={isGreenhouse ? "سفارش اختصاصی تولید" : undefined}
                      onRequest={goToOpenRequest}
                    />
                  ) : null}
                </div>
              ))}
            </div>
          ) : null}
        </main>
      </div>

      {items.length > 0 ? (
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
    </div>
  );
};

const ServiceRequestBanner = ({
  onRequest,
  title,
  body,
  cta,
  eyebrow,
}: {
  onRequest: () => void;
  title: string;
  body: string;
  cta: string;
  eyebrow?: string;
}) => (
  <section
    className={cn(
      "relative overflow-hidden text-white",
      eyebrow
        ? "rounded-3xl bg-linear-to-bl from-[#003e20] via-[#00532b] to-[#006a37] p-5 shadow-lg shadow-[#003e20]/15"
        : "mx-4 my-3.5 rounded-2xl bg-linear-to-l from-[#006a37] to-[#0B8F4D] p-4 shadow-[0_8px_24px_rgba(0,106,55,0.16)]",
    )}
  >
    <div className="pointer-events-none absolute -left-12 -top-12 size-36 rounded-full bg-emerald-400/20 blur-2xl" />
    <div className="pointer-events-none absolute -bottom-10 -right-10 size-32 rounded-full bg-emerald-300/15 blur-xl" />

    <div className="relative min-w-0">
      {eyebrow ? (
        <p className="mb-2 inline-flex items-center rounded-full border border-white/10 bg-white/15 px-2.5 py-1 text-[11px] font-medium text-emerald-100">
          {eyebrow}
        </p>
      ) : null}
      <h2 className="text-[15px] font-extrabold leading-7">{title}</h2>
      <p className="mt-2 text-[12px] leading-6 text-white/85">{body}</p>
    </div>

    <button
      type="button"
      onClick={onRequest}
      className="relative mt-4 flex h-11 w-full items-center justify-center gap-2 rounded-2xl bg-white text-[13px] font-bold text-[#00532b] shadow-md transition hover:bg-emerald-50 active:scale-[0.98]"
    >
      {eyebrow ? <Plus className="size-4" /> : null}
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
                    {location ? <span className="text-[#c5cbc5]">·</span> : null}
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
                  ظرفیت: {provider.greenhouseCard.capacityLine}
                </p>
              ) : null}
              {provider.greenhouseCard?.spaceLine ? (
                <p className="text-[12px] text-[#3d4a3e]">{provider.greenhouseCard.spaceLine}</p>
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
  unit === "TRAY" ? "سینی" : unit === "POT" ? "گلدان" : unit === "M2" ? "متر" : "بوته";

const offeringTitle = (item: GreenhouseOffering) => {
  if (item.kind === "SPACE") return item.crop?.trim() || "اجاره فضای گلخانه";
  return [item.crop, item.variety].filter(Boolean).join(" ") || "نشا";
};

const offeringBadge = (item: GreenhouseOffering) => {
  if (item.kind === "SEED") return "سفارشی";
  if (item.kind === "SPACE") return "اجاره سالن";
  if (item.kind === "CAPACITY") return "ظرفیت";
  if (item.cellsPerTray) return `سینی ${fa(item.cellsPerTray)}`;
  return null;
};

const visibleOfferings = (provider: ServiceProviderPublic, tab: GreenhouseTab) => {
  const all = provider.greenhouseCard?.offerings ?? [];
  const prefer =
    tab === "capacity" ? "CAPACITY" : tab === "space" ? "SPACE" : tab === "seed" ? "SEED" : tab === "nursery" ? "STOCK" : null;
  const ranked = prefer
    ? [...all].sort((a, b) => Number(b.kind === prefer) - Number(a.kind === prefer))
    : all;
  return ranked.slice(0, 3);
};

const GreenhouseVendorCard = ({
  provider,
  tab,
}: {
  provider: ServiceProviderPublic;
  tab: GreenhouseTab;
}) => {
  const name = provider.displayName?.trim() || provider.name;
  const location = [provider.cityName, provider.provinceName].filter(Boolean).join("، ");
  const verified = (provider.trustLevel ?? 0) >= 2;
  const offerings = visibleOfferings(provider, tab);
  const count = provider.greenhouseCard?.offeringCount ?? offerings.length;
  const profileHref = serviceProviderPublicPath(provider.slug);
  const inquiryHref = serviceRequestPath("GREENHOUSE", { targetServiceProfileId: provider.id });

  return (
    <section className="rounded-3xl border border-slate-200/80 bg-white p-4 shadow-[0_4px_20px_-2px_rgba(0,40,20,0.05)]">
      <div className="flex items-center justify-between border-b border-slate-100 pb-3.5">
        <Link href={profileHref} className="flex min-w-0 items-center gap-3">
          <div className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-linear-to-br from-emerald-500 to-[#006a37] text-lg font-black text-white shadow-md shadow-[#006a37]/20">
            {name.trim().charAt(0) || "گ"}
          </div>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-1.5">
              <h2 className="text-sm font-bold leading-snug text-slate-900">{name}</h2>
              {verified ? (
                <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200/60 bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-700">
                  <BadgeCheck className="size-3" />
                  تأیید شده
                </span>
              ) : null}
            </div>
            <div className="mt-1 flex items-center gap-2 text-xs text-slate-500">
              {location ? (
                <span className="inline-flex min-w-0 items-center gap-1">
                  <MapPin className="size-3.5 shrink-0 text-slate-400" />
                  <span className="truncate">{location}</span>
                </span>
              ) : null}
              {count > 0 ? (
                <>
                  {location ? <span className="text-slate-300">•</span> : null}
                  <span className="shrink-0 font-medium">{fa(count)} محصول آماده تحویل</span>
                </>
              ) : null}
            </div>
          </div>
        </Link>
        <Link
          href={profileHref}
          aria-label="مشاهده مشخصات گلخانه"
          className="rounded-xl p-1.5 text-slate-400 transition hover:bg-slate-50 hover:text-[#006a37]"
        >
          <ChevronLeft className="size-5" />
        </Link>
      </div>

      {offerings.length > 0 ? (
        <div className="grid grid-cols-3 gap-2.5 pt-3.5">
          {offerings.map((item) => {
            const title = offeringTitle(item);
            const badge = offeringBadge(item);
            const intent =
              item.kind === "SPACE" ? "RENT_SPACE" : item.kind === "CAPACITY" ? "RESERVE_CAPACITY" : "BUY_INVENTORY";
            return (
              <Link
                key={`${item.source}-${item.id}`}
                href={serviceRequestPath("GREENHOUSE", {
                  targetServiceProfileId: provider.id,
                  intent,
                  crop: item.crop,
                  stock: item.kind === "STOCK",
                })}
                className="flex flex-col rounded-2xl border border-slate-100 bg-slate-50/80 p-2"
              >
                <div className="relative mb-2 aspect-square w-full overflow-hidden rounded-xl bg-slate-200">
                  <Image
                    src={greenhousePhotoForCrop(title)}
                    alt=""
                    fill
                    className="object-cover"
                  />
                  {badge ? (
                    <span className="absolute bottom-1 right-1 rounded-md bg-black/60 px-1.5 py-0.5 text-[9px] text-white">
                      {badge}
                    </span>
                  ) : null}
                </div>
                <p className="line-clamp-1 text-xs font-bold text-slate-800">{title}</p>
                <div className="mt-1 flex items-baseline justify-between text-[11px]">
                  {item.priceAmount != null ? (
                    <>
                      <span className="font-bold text-[#006a37]">{fa(Math.round(item.priceAmount))}</span>
                      <span className="text-[10px] text-slate-500">تومان</span>
                    </>
                  ) : (
                    <span className="font-bold text-[#006a37]">توافقی</span>
                  )}
                </div>
                <span className="mt-0.5 text-[10px] font-medium text-slate-400">
                  {item.kind === "SPACE"
                    ? `${fa(item.available)} متر`
                    : `${fa(item.available)} ${nurseryUnitFa(item.unit)}`}
                </span>
              </Link>
            );
          })}
        </div>
      ) : null}

      <div className="mt-3.5 flex items-center justify-between border-t border-slate-100 pt-3">
        <p className="text-xs font-medium text-slate-500">استعلام مستقیم از گلخانه</p>
        <Link
          href={inquiryHref}
          className="inline-flex items-center gap-1 rounded-xl bg-emerald-50 px-3 py-1.5 text-xs font-bold text-[#006a37]"
        >
          استعلام و تماس
          <ChevronLeft className="size-3.5" />
        </Link>
      </div>
    </section>
  );
};

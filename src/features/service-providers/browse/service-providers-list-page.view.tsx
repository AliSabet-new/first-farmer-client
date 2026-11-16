"use client";

import { useState, type ReactNode } from "react";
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
    title: "نشا، ظرفیت یا فضای گلخانه لازم دارید؟",
    body: "درخواست ثبت کنید تا گلخانه‌های مناسب پیشنهاد قیمت بفرستند. فروش محصول برداشت‌شده در بازار محصولات است.",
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
  const [intent, setIntent] = useState<"" | "BUY_INVENTORY" | "RESERVE_CAPACITY" | "RENT_SPACE">("");
  const [plantKind, setPlantKind] = useState<"" | "SEEDLING" | "SAPLING" | "POTTED_PLANT">("");
  const [growingSystem, setGrowingSystem] = useState<"" | "SOIL" | "HYDROPONIC" | "SOILLESS" | "NFT" | "POT">("");
  const [hasStock, setHasStock] = useState(false);
  const [hasCapacity, setHasCapacity] = useState(false);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const debouncedSearch = useDebounce(search, 350);

  const feed = useServiceProvidersDirectory(
    {
      category,
      search: debouncedSearch.trim() || undefined,
      intent: category === "GREENHOUSE" && intent ? intent : undefined,
      plantKind: category === "GREENHOUSE" && plantKind ? plantKind : undefined,
      growingSystem: category === "GREENHOUSE" && growingSystem ? growingSystem : undefined,
      hasStock: category === "GREENHOUSE" && hasStock ? true : undefined,
      hasCapacity: category === "GREENHOUSE" && hasCapacity ? true : undefined,
    },
    true,
  );

  const items = feed.data ?? [];
  const mapHref = serviceMapPath(category);
  const requestHref = serviceRequestPath(category);
  const hasQuery = Boolean(
    debouncedSearch.trim() ||
      (category === "GREENHOUSE" &&
        (intent || plantKind || growingSystem || hasStock || hasCapacity)),
  );

  const goToOpenRequest = () => {
    if (profileLoading) return;
    if (!isAuthenticated) {
      window.location.assign(withReturnQuery("/auth/signin", requestHref));
      return;
    }
    router.push(requestHref);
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
          <div className="flex items-center">
            {category === "GREENHOUSE" ? (
              <button
                type="button"
                onClick={() => setFiltersOpen(true)}
                className={cn(
                  "relative flex size-9 items-center justify-center rounded-full transition active:scale-95",
                  plantKind || growingSystem || hasStock || hasCapacity
                    ? "bg-primary/10 text-primary"
                    : "text-[#1a1c1a] hover:bg-black/4",
                )}
                aria-label="فیلترها"
              >
                <SlidersHorizontal className="size-4" />
              </button>
            ) : null}
            <Link
              href={mapHref}
              className="flex size-9 items-center justify-center rounded-full text-[#1a1c1a] transition hover:bg-black/4 active:scale-95"
              aria-label="نمایش روی نقشه"
              title="نمایش روی نقشه"
            >
              <MapIcon className="size-4" />
            </Link>
          </div>
        }
      />

      <div className={cn(MOBILE_FIXED_HEADER_PT, "flex-1")}>
        <div className="border-b border-[#e5eae6] bg-[#f7f8f6] px-4 pb-2.5">
          <div className="relative">
            <Search className="pointer-events-none absolute right-3.5 top-1/2 size-4 -translate-y-1/2 text-[#8a928a]" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={
                category === "GREENHOUSE"
                  ? "جستجوی نام گلخانه یا محصول، مثلاً گوجه"
                  : "جستجوی نام خدمات‌دهنده..."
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

        {category === "GREENHOUSE" ? (
          <div className="flex items-center gap-0.5 overflow-x-auto border-b border-[#e5eae6] bg-[#f7f8f6] px-2 scrollbar-none">
            {(
              [
                ["", "همه"],
                ["BUY_INVENTORY", "نشا و نهال"],
                ["RESERVE_CAPACITY", "ظرفیت تولید"],
                ["RENT_SPACE", "اجاره فضا"],
              ] as const
            ).map(([value, label]) => (
              <button
                key={label}
                type="button"
                onClick={() => setIntent(value)}
                className={cn(
                  "-mb-px shrink-0 px-3.5 py-2.5 text-[12px] transition",
                  intent === value
                    ? "border-b-2 border-primary font-bold text-primary"
                    : "border-b-2 border-transparent font-medium text-[#6e7a6f]",
                )}
              >
                {label}
              </button>
            ))}
          </div>
        ) : null}
        {category === "GREENHOUSE" ? (
          <GreenhouseFilterSheet
            open={filtersOpen}
            onOpenChange={setFiltersOpen}
            plantKind={plantKind}
            growingSystem={growingSystem}
            hasStock={hasStock}
            hasCapacity={hasCapacity}
            onPlantKind={setPlantKind}
            onGrowingSystem={setGrowingSystem}
            onHasStock={setHasStock}
            onHasCapacity={setHasCapacity}
          />
        ) : null}

        <main>
          {feed.isLoading ? (
            <div className="divide-y divide-[#e5eae6] bg-white">
              {Array.from({ length: category === "GREENHOUSE" ? 3 : 4 }).map((_, index) => (
                <div key={index} className="px-4 py-4">
                  <div className="mb-3.5 flex gap-3">
                    <Skeleton className="size-14 shrink-0 rounded-2xl" />
                    <div className="min-w-0 flex-1 space-y-2 pt-1">
                      <Skeleton className="h-4 w-36 rounded-md" />
                      <Skeleton className="h-3 w-24 rounded-md" />
                    </div>
                  </div>
                  {category === "GREENHOUSE" ? (
                    <div className="grid grid-cols-3 gap-2">
                      {Array.from({ length: 3 }).map((__, tile) => (
                        <Skeleton key={tile} className="aspect-4/3 rounded-xl" />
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
                  onClick={() => setSearch("")}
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
            <div className="divide-y divide-[#e5eae6] bg-white pb-2">
              {items.map((item, index) => (
                <div key={item.id}>
                  <ServiceProviderCard
                    category={category}
                    provider={item}
                    aboveFold={index === 0}
                  />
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

const chipClass = (active: boolean) =>
  cn(
    "rounded-full px-3 py-1.5 text-[12px] font-semibold",
    active ? "bg-[#173222] text-white" : "bg-[#f4f7f4] text-[#24402c]",
  );

const GreenhouseFilterSheet = ({
  open,
  onOpenChange,
  plantKind,
  growingSystem,
  hasStock,
  hasCapacity,
  onPlantKind,
  onGrowingSystem,
  onHasStock,
  onHasCapacity,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  plantKind: "" | "SEEDLING" | "SAPLING" | "POTTED_PLANT";
  growingSystem: "" | "SOIL" | "HYDROPONIC" | "SOILLESS" | "NFT" | "POT";
  hasStock: boolean;
  hasCapacity: boolean;
  onPlantKind: (value: "" | "SEEDLING" | "SAPLING" | "POTTED_PLANT") => void;
  onGrowingSystem: (value: "" | "SOIL" | "HYDROPONIC" | "SOILLESS" | "NFT" | "POT") => void;
  onHasStock: (value: boolean) => void;
  onHasCapacity: (value: boolean) => void;
}) => (
  <BottomActionSheet
    open={open}
    onOpenChange={onOpenChange}
    title="فیلتر گلخانه‌ها"
    description="فقط وقتی لازم است انتخاب کنید"
    showCloseButton
  >
    <div className="space-y-4 px-4 pb-2" dir="rtl">
      <FilterGroup label="نوع گیاه">
        {(
          [
            ["", "همه"],
            ["SEEDLING", "نشا"],
            ["SAPLING", "نهال"],
            ["POTTED_PLANT", "بوته"],
          ] as const
        ).map(([value, label]) => (
          <button key={label} type="button" className={chipClass(plantKind === value)} onClick={() => onPlantKind(value)}>
            {label}
          </button>
        ))}
      </FilterGroup>
      <FilterGroup label="کشت">
        {(
          [
            ["", "همه"],
            ["SOIL", "خاکی"],
            ["HYDROPONIC", "هیدروپونیک"],
            ["POT", "گلدانی"],
          ] as const
        ).map(([value, label]) => (
          <button key={label} type="button" className={chipClass(growingSystem === value)} onClick={() => onGrowingSystem(value)}>
            {label}
          </button>
        ))}
      </FilterGroup>
      <div className="flex gap-2">
        <button type="button" className={chipClass(hasStock)} onClick={() => onHasStock(!hasStock)}>
          فقط موجود
        </button>
        <button type="button" className={chipClass(hasCapacity)} onClick={() => onHasCapacity(!hasCapacity)}>
          ظرفیت باز
        </button>
      </div>
      <Button className="h-11 w-full rounded-xl bg-[#173222]" onClick={() => onOpenChange(false)}>
        نمایش نتایج
      </Button>
    </div>
  </BottomActionSheet>
);

const FilterGroup = ({ label, children }: { label: string; children: ReactNode }) => (
  <div>
    <p className="mb-2 text-[12px] font-semibold text-[#6e7a6f]">{label}</p>
    <div className="flex flex-wrap gap-2">{children}</div>
  </div>
);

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

  const previews = (provider.greenhouseCard?.previews ?? []).slice(0, 3);
  if (category === "GREENHOUSE") {
    const profileHref = serviceProviderPublicPath(provider.slug);
    return (
      <article className="group block bg-white px-4 py-4 transition active:bg-[#f7f8f6]">
        <Link href={profileHref} className="mb-3.5 flex items-start gap-3">
          <div
            className={cn(
              "relative size-14 shrink-0 overflow-hidden rounded-2xl bg-[#f4f4f0]",
              isVerified ? "ring-2 ring-primary/25" : "ring-1 ring-[#e5eae6]",
            )}
          >
            {avatarUrl ? (
              <Image src={avatarUrl} alt="" fill unoptimized aboveFold={aboveFold} className="object-cover" />
            ) : (
              <div className="flex size-full items-center justify-center bg-primary/10 text-primary">
                <span className="text-[14px] font-black">{profileInitials({ firstName: name })}</span>
              </div>
            )}
          </div>
          <div className="min-w-0 flex-1 pt-0.5">
            <div className="flex items-start gap-2">
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-1.5">
                  <h3 className="text-[15px] font-bold leading-6 text-[#1a1c1a]">{name}</h3>
                  {isVerified ? (
                    <span className="inline-flex shrink-0 items-center gap-0.5 rounded-full bg-primary/10 px-2 py-0.5 text-[10px] font-bold text-primary">
                      <BadgeCheck className="size-3" />
                      تأیید شده
                    </span>
                  ) : null}
                </div>
                <div className="mt-1 flex flex-wrap items-center gap-x-1.5 text-[11px] leading-4 text-[#6e7a6f]">
                  {location ? (
                    <span className="inline-flex min-w-0 items-center gap-0.5">
                      <MapPin className="size-3.5 shrink-0 opacity-70" />
                      <span className="truncate">{location}</span>
                    </span>
                  ) : null}
                  {previews.length > 0 ? (
                    <>
                      {location ? <span className="text-[#c5cbc5]">·</span> : null}
                      <span className="inline-flex items-center gap-0.5 tabular-nums">
                        <Package className="size-3.5 shrink-0 opacity-70" />
                        {previews.length.toLocaleString("fa-IR")} مورد
                      </span>
                    </>
                  ) : null}
                </div>
              </div>
              <ChevronLeft className="mt-1 size-4 shrink-0 text-[#c5cbc5]" />
            </div>
          </div>
        </Link>
        {previews.length > 0 ? (
          <div className="grid grid-cols-3 items-stretch gap-2">
            {previews.map((preview) => {
              const [price, meta] = preview.detail.split(" · ");
              return (
                <Link
                  key={`${preview.kind}-${preview.title}`}
                  href={profileHref}
                  className="flex min-w-0 flex-col overflow-hidden rounded-xl"
                >
                  <div className="relative aspect-4/3 overflow-hidden rounded-xl bg-[#f4f4f0] ring-1 ring-[#e5eae6]/80">
                    <Image
                      src={greenhousePhotoForCrop(preview.title)}
                      alt=""
                      fill
                      aboveFold={aboveFold}
                      className="object-cover"
                    />
                  </div>
                  <div className="min-w-0 space-y-0.5 px-1.5 pt-1.5 text-right">
                    {price ? (
                      <p className="truncate text-[10px] font-extrabold leading-4 text-primary">{price}</p>
                    ) : null}
                    <p className="line-clamp-1 text-[11px] font-semibold leading-4 text-[#1a1c1a]">
                      {preview.title}
                    </p>
                    {meta ? (
                      <p className="truncate text-[10px] font-medium leading-4 text-[#6f7a6e]">{meta}</p>
                    ) : null}
                  </div>
                </Link>
              );
            })}
          </div>
        ) : (
          <p className="text-[12px] leading-5 text-[#6e7a6f]">
            {description || `خدمات ${config.shortLabelFa}`}
          </p>
        )}
      </article>
    );
  }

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

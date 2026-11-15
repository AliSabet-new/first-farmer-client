"use client";

import { useState } from "react";
import { Image } from "@/components/app-image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  BadgeCheck,
  ChevronLeft,
  Clock3,
  Map as MapIcon,
  MapPin,
  Search,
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
  const [crop, setCrop] = useState("");
  const [intent, setIntent] = useState<"" | "BUY_INVENTORY" | "RESERVE_CAPACITY" | "RENT_SPACE">("");
  const [plantKind, setPlantKind] = useState<"" | "SEEDLING" | "SAPLING" | "POTTED_PLANT">("");
  const [growingSystem, setGrowingSystem] = useState<"" | "SOIL" | "HYDROPONIC" | "SOILLESS" | "NFT" | "POT">("");
  const [hasStock, setHasStock] = useState(false);
  const [hasCapacity, setHasCapacity] = useState(false);
  const debouncedSearch = useDebounce(search, 350);
  const debouncedCrop = useDebounce(crop, 350);

  const feed = useServiceProvidersDirectory(
    {
      category,
      search: debouncedSearch.trim() || undefined,
      crop: category === "GREENHOUSE" ? debouncedCrop.trim() || undefined : undefined,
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
        (debouncedCrop.trim() || intent || plantKind || growingSystem || hasStock || hasCapacity)),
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
          <Link
            href={mapHref}
            className="flex size-9 items-center justify-center rounded-full text-[#1a1c1a] transition hover:bg-black/4 active:scale-95"
            aria-label="نمایش روی نقشه"
            title="نمایش روی نقشه"
          >
            <MapIcon className="size-4" />
          </Link>
        }
      />

      <div className={cn(MOBILE_FIXED_HEADER_PT, "flex-1")}>
        <div className="border-b border-[#e5eae6] bg-[#f7f8f6] px-4 pb-2.5">
          <div className="relative">
            <Search className="pointer-events-none absolute right-3.5 top-1/2 size-4 -translate-y-1/2 text-[#8a928a]" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="جستجوی نام خدمات‌دهنده..."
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
          <div className="space-y-2 px-4 pb-2">
            <Input
              value={crop}
              onChange={(event) => setCrop(event.target.value)}
              placeholder="گونه، مثلاً گوجه"
              className="h-10 rounded-2xl border-0 bg-white text-[12px] ring-1 ring-[#e5eae6]"
            />
            <div className="grid grid-cols-2 gap-2">
              <select
                value={intent}
                onChange={(event) => setIntent(event.target.value as typeof intent)}
                className="col-span-2 h-10 w-full rounded-2xl bg-white px-3 text-[12px] ring-1 ring-[#e5eae6]"
              >
                <option value="">همه خدمات</option>
                <option value="BUY_INVENTORY">نشا و نهال</option>
                <option value="RESERVE_CAPACITY">ظرفیت تولید</option>
                <option value="RENT_SPACE">اجاره فضا</option>
              </select>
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

        {category === "GREENHOUSE" ? (
          <div className="grid grid-cols-2 gap-2 px-4 py-3">
            {(
              [
                ["نشا و نهال", `${requestHref}?intent=BUY_INVENTORY`],
                ["رزرو ظرفیت تولید", `${requestHref}?intent=RESERVE_CAPACITY`],
                ["اجاره فضای گلخانه", `${requestHref}?intent=RENT_SPACE`],
                ["درخواست تأمین", `${requestHref}?intent=CUSTOM`],
              ] as const
            ).map(([label, href]) => (
              <Link
                key={label}
                href={href}
                className="rounded-2xl bg-white px-3 py-3 text-[12px] font-bold leading-5 text-[#1a1c1a] ring-1 ring-[#e5eae6]"
              >
                {label}
              </Link>
            ))}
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

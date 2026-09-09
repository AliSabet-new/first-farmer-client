"use client";

import { useState } from "react";
import { Image } from "@/components/app-image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Clock3,
  Map as MapIcon,
  MapPin,
  Megaphone,
  Search,
  X,
} from "lucide-react";

import { ApplyCategorySheet } from "@/features/businesses/components/apply-category-sheet.view";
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
  isServiceCategoryPhase0,
  type ServiceCategoryPhase0,
} from "@/features/service-providers/service-category.registry";
import {
  SERVICE_PROVIDERS_HUB_PATH,
  serviceMapPath,
  serviceProviderPublicPath,
  serviceRequestPath,
} from "@/features/service-providers/service-providers.routes";
import { resolveStorageUrl } from "@/features/profile/profile.utils";
import { useDebounce } from "@/hooks/use-debounce";
import { useIsAuthenticated } from "@/hooks/use-is-authenticated";
import { useProfile } from "@/features/profile/api/use-profile.api";
import { withReturnQuery } from "@/lib/auth-intent.utils";
import { cn } from "@/lib/utils";

const SURFACE = "#f3f7f2";
const CARD =
  "rounded-3xl border border-emerald-950/8 bg-white shadow-[0_10px_32px_rgba(26,61,39,0.055)]";

const fa = (n: number) => n.toLocaleString("fa-IR");

type ServiceProvidersListPageViewProps = {
  category: ServiceCategoryPhase0;
};

export const ServiceProvidersListPageView = ({
  category,
}: ServiceProvidersListPageViewProps) => {
  const router = useRouter();
  const goBack = useNavigateBack(SERVICE_PROVIDERS_HUB_PATH);
  const config = SERVICE_CATEGORY_CONFIG[category];
  const { isLoading: profileLoading } = useProfile();
  const isAuthenticated = useIsAuthenticated();
  const [search, setSearch] = useState("");
  const [applyOpen, setApplyOpen] = useState(false);
  const debouncedSearch = useDebounce(search, 350);

  const feed = useServiceProvidersDirectory(
    {
      category,
      search: debouncedSearch.trim() || undefined,
    },
    true,
  );

  const items = feed.data ?? [];
  const mapHref = serviceMapPath(category);
  const requestHref = serviceRequestPath(category, { kind: "OPEN_REQUEST" });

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
      className="mx-auto flex min-h-dvh w-full max-w-md flex-col pb-28 text-[#171d18]"
      style={{ backgroundColor: SURFACE }}
      dir="rtl"
    >
      <MobileFixedPageHeader
        title={config.labelFa}
        subtitle={config.mapBadgeFa}
        onBack={goBack}
        centerTitle
        borderClassName="border-emerald-950/5"
        className="bg-white/90"
        right={
          <Link
            href={mapHref}
            className="flex size-9 items-center justify-center rounded-full bg-[#edf3eb] text-emerald-900 transition hover:bg-emerald-100 active:scale-95"
            aria-label="نمایش روی نقشه"
            title="نمایش روی نقشه"
          >
            <MapIcon className="size-4" />
          </Link>
        }
      />

      <div className={cn(MOBILE_FIXED_HEADER_PT, "flex-1")}>
        <div className="space-y-2.5 border-b border-emerald-950/6 bg-white/70 px-4 pb-3">
          <div className="relative">
            <Search className="pointer-events-none absolute right-3 top-1/2 size-4 -translate-y-1/2 text-[#8a928a]" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="جستجو نام خدمات‌دهنده..."
              className="h-11 rounded-2xl border-0 bg-white pr-9 pl-9 text-[13px] shadow-sm ring-1 ring-emerald-950/8 placeholder:text-[#9aa19a] focus-visible:ring-2 focus-visible:ring-primary/25"
            />
            {search ? (
              <button
                type="button"
                onClick={() => setSearch("")}
                className="absolute left-2.5 top-1/2 flex size-7 -translate-y-1/2 items-center justify-center rounded-full text-[#8a928a] transition hover:bg-[#edf3eb]"
                aria-label="پاک کردن جستجو"
              >
                <X className="size-3.5" />
              </button>
            ) : null}
          </div>

          <button
            type="button"
            onClick={goToOpenRequest}
            className="flex w-full items-center gap-3 rounded-2xl border border-primary/15 bg-primary/5 px-3.5 py-3 text-right transition hover:bg-primary/10 active:scale-[0.99]"
          >
            <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-sm">
              <Megaphone className="size-4" />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block text-[13px] font-bold text-foreground">
                درخواست خدمت {config.shortLabelFa}
              </span>
              <span className="mt-0.5 block text-[11px] leading-5 text-muted-foreground">
                درخواست عمومی بفرستید تا ارائه‌دهندگان پیشنهاد قیمت بدهند
              </span>
            </span>
          </button>
        </div>

        <div className="space-y-3 px-4 py-4">
          {feed.isLoading ? (
            Array.from({ length: 4 }).map((_, index) => (
              <Skeleton key={index} className="h-28 w-full rounded-3xl" />
            ))
          ) : items.length === 0 ? (
            <div className={cn(CARD, "px-5 py-10 text-center")}>
              <MapPin className="mx-auto size-8 text-muted-foreground/40" />
              <p className="mt-3 text-[13px] font-bold">خدمات‌دهنده‌ای پیدا نشد</p>
              <p className="mt-1 text-[11px] leading-5 text-muted-foreground">
                هنوز کسی در این دسته تأیید نشده. می‌توانید درخواست عمومی ثبت کنید
                یا خودتان خدمات‌دهنده شوید.
              </p>
              <div className="mt-5 flex flex-col items-center gap-2">
                <Button className="rounded-xl" onClick={goToOpenRequest}>
                  ثبت درخواست خدمت
                </Button>
                <Button
                  variant="ghost"
                  className="text-[12px] text-muted-foreground"
                  onClick={() => setApplyOpen(true)}
                >
                  می‌خواهم خدمات‌دهنده شوم
                </Button>
              </div>
            </div>
          ) : (
            items.map((item) => {
              const logo = resolveStorageUrl(item.logoUrl ?? item.coverUrl);
              const city =
                [item.cityName, item.provinceName].filter(Boolean).join(" · ") ||
                null;
              const categories = (item.categories ?? []).filter(
                isServiceCategoryPhase0,
              );
              const years =
                item.yearsOfExperience != null
                  ? Number(item.yearsOfExperience)
                  : null;

              return (
                <Link
                  key={item.id}
                  href={serviceProviderPublicPath(item.slug)}
                  className={cn(
                    CARD,
                    "flex gap-3 p-3 transition hover:border-primary/30 active:scale-[0.99]",
                  )}
                >
                  <div className="relative size-24 shrink-0 overflow-hidden rounded-2xl bg-[#eef3ec]">
                    {logo ? (
                      <Image
                        src={logo}
                        alt={item.name}
                        fill
                        unoptimized
                        className="object-cover"
                        sizes="88px"
                      />
                    ) : (
                      <div className="relative flex size-full items-center justify-center">
                        <Image
                          src={config.iconSrc}
                          alt=""
                          width={36}
                          height={36}
                          className="object-contain opacity-40"
                        />
                      </div>
                    )}
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-2">
                      <h2 className="line-clamp-1 text-[14px] font-extrabold text-[#152219]">
                        {item.displayName?.trim() || item.name}
                      </h2>
                      <span className="shrink-0 rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-semibold text-emerald-700">
                        فعال
                      </span>
                    </div>

                    {city ? (
                      <p className="mt-1 flex items-center gap-1 text-[11px] text-[#718076]">
                        <MapPin className="size-3 shrink-0 opacity-70" />
                        <span className="line-clamp-1">{city}</span>
                      </p>
                    ) : null}

                    <div className="mt-2 flex flex-wrap items-center gap-1.5">
                      {years != null && Number.isFinite(years) ? (
                        <span className="inline-flex items-center gap-1 rounded-full bg-[#edf3eb] px-2 py-0.5 text-[10px] font-semibold text-emerald-900">
                          <Clock3 className="size-3" />
                          {fa(years)} سال سابقه
                        </span>
                      ) : null}
                      {(categories.length > 0 ? categories : [category]).map(
                        (id) => (
                          <span
                            key={id}
                            className={cn(
                              "rounded-full px-2 py-0.5 text-[10px] font-semibold text-white",
                              id === "DRONE"
                                ? "bg-sky-600"
                                : id === "COMBINE"
                                  ? "bg-amber-600"
                                  : "bg-emerald-700",
                            )}
                          >
                            {SERVICE_CATEGORY_CONFIG[id].shortLabelFa}
                          </span>
                        ),
                      )}
                    </div>
                  </div>
                </Link>
              );
            })
          )}
        </div>
      </div>

      {items.length > 0 ? (
        <div className="pointer-events-none fixed inset-x-0 bottom-6 z-20 flex justify-center">
          <Link
            href={mapHref}
            className="pointer-events-auto flex items-center gap-2 rounded-full bg-[#152219] px-5 py-2.5 text-[13px] font-semibold text-white shadow-lg shadow-black/20 transition active:scale-95"
          >
            <MapIcon className="size-4" />
            نمایش روی نقشه
          </Link>
        </div>
      ) : null}

      <ApplyCategorySheet
        open={applyOpen}
        onOpenChange={setApplyOpen}
        step="apply-service-category"
      />
    </div>
  );
};

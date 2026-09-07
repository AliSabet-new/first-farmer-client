"use client";

import { useState } from "react";
import { Image } from "@/components/app-image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ChevronRight,
  Map as MapIcon,
  MapPin,
  Megaphone,
  Search,
} from "lucide-react";

import { ApplyCategorySheet } from "@/features/businesses/components/apply-category-sheet.view";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { formatPrice } from "@/features/businesses/utils/marketplace-labels.utils";
import { useServiceOfferingsFeed } from "@/features/service-providers/api/use-service-providers.api";
import {
  SERVICE_CATEGORY_CONFIG,
  type ServiceCategoryPhase0,
} from "@/features/service-providers/service-category.registry";
import {
  serviceMapPath,
  serviceOfferingDetailPath,
  serviceRequestPath,
} from "@/features/service-providers/service-providers.routes";
import {
  SERVICE_PRICING_BASIS_LABELS,
  resolveServicePrice,
  type ServicePricingBasis,
} from "@/features/service-providers/types";
import { resolveStorageUrl } from "@/features/profile/profile.utils";
import { useDebounce } from "@/hooks/use-debounce";
import { useIsAuthenticated } from "@/hooks/use-is-authenticated";
import { useProfile } from "@/features/profile/api/use-profile.api";
import { withReturnQuery } from "@/lib/auth-intent.utils";
import { cn } from "@/lib/utils";

type ServiceOfferingsListPageViewProps = {
  category: ServiceCategoryPhase0;
};

const pricingLabel = (basis?: string | null) => {
  if (!basis) return null;
  return SERVICE_PRICING_BASIS_LABELS[basis as ServicePricingBasis] ?? basis;
};

export const ServiceOfferingsListPageView = ({
  category,
}: ServiceOfferingsListPageViewProps) => {
  const router = useRouter();
  const config = SERVICE_CATEGORY_CONFIG[category];
  const { isLoading: profileLoading } = useProfile();
  const isAuthenticated = useIsAuthenticated();
  const [search, setSearch] = useState("");
  const [applyOpen, setApplyOpen] = useState(false);
  const debouncedSearch = useDebounce(search, 350);

  const feed = useServiceOfferingsFeed(category, {
    search: debouncedSearch.trim() || undefined,
    limit: 30,
  });

  const items = feed.data ?? [];
  const mapHref = serviceMapPath(category);
  const requestHref = serviceRequestPath(category);

  const goToOpenRequest = () => {
    if (profileLoading) return;
    if (!isAuthenticated) {
      window.location.assign(withReturnQuery("/auth/signin", requestHref));
      return;
    }
    router.push(requestHref);
  };

  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-md flex-col bg-muted/20 pb-28" dir="rtl">
      <header className="sticky top-0 z-20 border-b border-border/70 bg-background/95 backdrop-blur">
        <div className="flex items-center gap-2 px-3 py-3">
          <button
            type="button"
            onClick={() => router.push("/services")}
            className="flex size-9 shrink-0 items-center justify-center rounded-full text-muted-foreground transition hover:bg-muted"
            aria-label="بازگشت"
          >
            <ChevronRight className="size-5" />
          </button>
          <div className="min-w-0 flex-1">
            <h1 className="truncate text-[15px] font-bold">{config.labelFa}</h1>
            <p className="text-[11px] text-muted-foreground">{config.mapBadgeFa}</p>
          </div>
          <Link
            href={mapHref}
            className="flex size-9 shrink-0 items-center justify-center rounded-full border border-border bg-card text-foreground transition hover:bg-muted active:scale-95"
            aria-label="نمایش روی نقشه"
            title="نمایش روی نقشه"
          >
            <MapIcon className="size-4" />
          </Link>
        </div>

        <div className="space-y-2.5 px-4 pb-3">
          <div className="relative">
            <Search className="absolute right-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="جستجو عنوان یا کسب‌وکار..."
              className="h-11 rounded-xl border-border/80 bg-muted/30 pr-9"
            />
          </div>
          <button
            type="button"
            onClick={goToOpenRequest}
            className="flex w-full items-center gap-3 rounded-2xl border border-primary/20 bg-primary/5 px-3.5 py-3 text-right transition hover:bg-primary/10 active:scale-[0.99]"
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
      </header>

      <div className="flex-1 space-y-3 px-4 py-4">
        {feed.isLoading ? (
          Array.from({ length: 4 }).map((_, index) => (
            <Skeleton key={index} className="h-32 w-full rounded-2xl" />
          ))
        ) : items.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-border/70 bg-card px-5 py-10 text-center shadow-sm">
            <MapPin className="mx-auto size-8 text-muted-foreground/40" />
            <p className="mt-3 text-[13px] font-medium">خدمتی پیدا نشد</p>
            <p className="mt-1 text-[11px] leading-5 text-muted-foreground">
              هنوز ارائه‌دهنده‌ای در این دسته ثبت نشده. می‌توانید درخواست عمومی
              ثبت کنید تا وقتی کسی اضافه شد ببیند.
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
            const cover = resolveStorageUrl(
              item.coverUrl ?? item.coverPath ?? item.media?.coverUrl,
            );
            const basis = pricingLabel(item.pricingBasis);
            return (
              <Link
                key={item.id}
                href={serviceOfferingDetailPath(category, item.id)}
                className="flex gap-3 rounded-2xl border border-border/70 bg-card p-3 shadow-sm transition hover:border-primary/40 active:scale-[0.99]"
              >
                <div className="relative size-24 shrink-0 overflow-hidden rounded-xl bg-muted">
                  {cover ? (
                    <Image
                      src={cover}
                      alt={item.title}
                      fill
                      unoptimized
                      className="object-cover"
                      sizes="96px"
                    />
                  ) : (
                    <div className="relative flex size-full items-center justify-center bg-muted">
                      <Image
                        src={config.iconSrc}
                        alt=""
                        width={36}
                        height={36}
                        className="object-contain opacity-40"
                      />
                    </div>
                  )}
                  <span
                    className={cn(
                      "absolute right-1 top-1 rounded-md px-1.5 py-0.5 text-[9px] font-bold text-white shadow-sm",
                      category === "DRONE"
                        ? "bg-sky-600"
                        : category === "COMBINE"
                          ? "bg-amber-600"
                          : "bg-emerald-700",
                    )}
                  >
                    {config.shortLabelFa}
                  </span>
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-start justify-between gap-2">
                    <h2 className="line-clamp-1 text-[14px] font-bold">{item.title}</h2>
                    {item.isAvailable === false ? (
                      <span className="shrink-0 rounded-full bg-rose-50 px-2 py-0.5 text-[10px] font-semibold text-rose-700">
                        غیرفعال
                      </span>
                    ) : (
                      <span className="shrink-0 rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-semibold text-emerald-700">
                        آماده
                      </span>
                    )}
                  </div>
                  <p className="mt-0.5 line-clamp-1 text-[11px] text-muted-foreground">
                    {item.business?.name}
                    {item.cityName ? ` · ${item.cityName}` : ""}
                  </p>
                  <p className="mt-1.5 text-[13px] font-bold text-primary">
                    {formatPrice(resolveServicePrice(item))}
                    {basis ? (
                      <span className="mr-1 text-[10px] font-normal text-muted-foreground">
                        / {basis}
                      </span>
                    ) : null}
                  </p>
                </div>
              </Link>
            );
          })
        )}
      </div>

      {items.length > 0 ? (
        <div className="pointer-events-none fixed inset-x-0 bottom-6 z-20 flex justify-center">
          <Link
            href={mapHref}
            className="pointer-events-auto flex items-center gap-2 rounded-full bg-foreground px-5 py-2.5 text-[13px] font-semibold text-background shadow-lg shadow-black/20 transition active:scale-95"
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

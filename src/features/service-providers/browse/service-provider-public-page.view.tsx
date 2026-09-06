"use client";

import { useState } from "react";
import { Image } from "@/components/app-image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ChevronLeft, ChevronRight, MapPin } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { formatPrice } from "@/features/businesses/utils/marketplace-labels.utils";
import { useServiceProviderBySlug } from "@/features/service-providers/api/use-service-providers.api";
import {
  SERVICE_CATEGORY_CONFIG,
  isServiceCategoryPhase0,
  type ServiceCategoryPhase0,
} from "@/features/service-providers/service-category.registry";
import {
  SERVICE_PROVIDERS_HUB_PATH,
  serviceOfferingDetailPath,
  serviceRequestPath,
} from "@/features/service-providers/service-providers.routes";
import {
  SERVICE_PRICING_BASIS_LABELS,
  resolveServicePrice,
  type ServicePricingBasis,
} from "@/features/service-providers/types";
import { resolveStorageUrl } from "@/features/profile/profile.utils";

type ServiceProviderPublicPageViewProps = {
  slug: string;
};

export const ServiceProviderPublicPageView = ({
  slug,
}: ServiceProviderPublicPageViewProps) => {
  const router = useRouter();
  const { data, isLoading, isError } = useServiceProviderBySlug(slug);
  const [selectedCategory, setSelectedCategory] =
    useState<ServiceCategoryPhase0 | null>(null);

  if (isLoading) {
    return (
      <div className="mx-auto max-w-md space-y-3 p-4" dir="rtl">
        <Skeleton className="h-40 w-full rounded-2xl" />
        <Skeleton className="h-8 w-2/3" />
        <Skeleton className="h-24 w-full rounded-2xl" />
      </div>
    );
  }

  if (isError || !data) {
    return (
      <div
        className="mx-auto max-w-md p-6 text-center text-sm text-muted-foreground"
        dir="rtl"
      >
        خدمات‌دهنده یافت نشد.
        <div className="mt-4 flex justify-center">
          <Button asChild variant="outline" className="rounded-xl">
            <Link href={SERVICE_PROVIDERS_HUB_PATH}>بازگشت</Link>
          </Button>
        </div>
      </div>
    );
  }

  const displayName = data.displayName?.trim() || data.name;
  const cover = resolveStorageUrl(data.coverUrl);
  const logo = resolveStorageUrl(data.logoUrl);
  const categories = (data.categories ?? []).filter(isServiceCategoryPhase0);
  const primaryCategory: ServiceCategoryPhase0 =
    selectedCategory ?? categories[0] ?? "DRONE";
  const offerings = data.offerings ?? [];
  const location = [data.cityName, data.provinceName].filter(Boolean).join("، ");
  const requestHref = serviceRequestPath(primaryCategory, {
    visibility: "DIRECT",
    targetBusinessId: data.id,
    title: `درخواست خدمت از ${displayName}`,
  });

  return (
    <div
      className="mx-auto min-h-dvh w-full max-w-md bg-muted/20 pb-28"
      dir="rtl"
    >
      <header className="sticky top-0 z-20 flex items-center gap-2 border-b border-border/70 bg-background/95 px-3 py-3 backdrop-blur">
        <button
          type="button"
          onClick={() => router.push(SERVICE_PROVIDERS_HUB_PATH)}
          className="flex size-9 shrink-0 items-center justify-center rounded-full text-muted-foreground transition hover:bg-muted"
          aria-label="بازگشت"
        >
          <ChevronRight className="size-5" />
        </button>
        <div className="min-w-0 flex-1">
          <h1 className="truncate text-[15px] font-bold">{displayName}</h1>
          <p className="text-[11px] text-muted-foreground">خدمات‌دهنده</p>
        </div>
      </header>

      <div className="relative h-40 w-full bg-muted">
        {cover ? (
          <Image
            src={cover}
            alt={displayName}
            fill
            unoptimized
            className="object-cover"
            sizes="(max-width: 28rem) 100vw, 28rem"
            priority
          />
        ) : (
          <div className="flex size-full items-center justify-center bg-emerald-50">
            <span className="text-sm font-semibold text-emerald-800/60">
              {displayName.slice(0, 1)}
            </span>
          </div>
        )}
      </div>

      <div className="space-y-3 px-4 py-4">
        <section className="rounded-2xl border border-border/70 bg-card p-4 shadow-sm">
          <div className="flex items-start gap-3">
            <div className="relative size-14 shrink-0 overflow-hidden rounded-xl bg-muted ring-1 ring-border">
              {logo ? (
                <Image
                  src={logo}
                  alt=""
                  fill
                  unoptimized
                  className="object-cover"
                  sizes="56px"
                />
              ) : null}
            </div>
            <div className="min-w-0 flex-1">
              <h2 className="text-[16px] font-bold leading-snug">{displayName}</h2>
              {location ? (
                <p className="mt-1 flex items-center gap-1 text-[12px] text-muted-foreground">
                  <MapPin className="size-3.5 shrink-0" />
                  {location}
                </p>
              ) : null}
            </div>
          </div>

          {categories.length > 0 ? (
            <div className="mt-3 flex flex-wrap gap-1.5">
              {categories.map((id) => {
                const active = primaryCategory === id;
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setSelectedCategory(id)}
                    className={
                      active
                        ? "rounded-full bg-primary px-2.5 py-1 text-[10px] font-semibold text-primary-foreground"
                        : "rounded-full bg-primary/10 px-2.5 py-1 text-[10px] font-semibold text-primary"
                    }
                  >
                    {SERVICE_CATEGORY_CONFIG[id].shortLabelFa}
                  </button>
                );
              })}
            </div>
          ) : null}

          {data.description ? (
            <p className="mt-3 whitespace-pre-wrap text-[13px] leading-7 text-muted-foreground">
              {data.description}
            </p>
          ) : null}
        </section>

        {offerings.length > 0 ? (
          <section className="space-y-2">
            <h3 className="px-0.5 text-[13px] font-bold">خدمات</h3>
            {offerings.map((item) => {
              const cat = isServiceCategoryPhase0(item.category)
                ? item.category
                : primaryCategory;
              const basis = item.pricingBasis
                ? SERVICE_PRICING_BASIS_LABELS[
                    item.pricingBasis as ServicePricingBasis
                  ] ?? item.pricingBasis
                : null;
              return (
                <Link
                  key={item.id}
                  href={serviceOfferingDetailPath(cat, item.id)}
                  className="flex items-center justify-between gap-2 rounded-2xl border border-border/70 bg-card p-3.5 shadow-sm transition hover:border-primary/40 active:scale-[0.99]"
                >
                  <div className="min-w-0">
                    <p className="truncate text-[14px] font-bold">{item.title}</p>
                    <p className="mt-0.5 text-[12px] font-semibold text-primary">
                      {formatPrice(resolveServicePrice(item))}
                      {basis ? (
                        <span className="mr-1 text-[10px] font-normal text-muted-foreground">
                          / {basis}
                        </span>
                      ) : null}
                    </p>
                  </div>
                  <ChevronLeft className="size-4 shrink-0 text-muted-foreground/50" />
                </Link>
              );
            })}
          </section>
        ) : null}
      </div>

      <div className="fixed inset-x-0 bottom-0 z-30 bg-gradient-to-t from-background via-background/95 to-transparent p-4 pt-8">
        <div className="mx-auto max-w-md">
          <Button
            asChild
            className="h-12 w-full rounded-2xl text-[14px] font-bold shadow-lg shadow-primary/25"
          >
            <Link href={requestHref}>درخواست خدمت</Link>
          </Button>
        </div>
      </div>
    </div>
  );
};

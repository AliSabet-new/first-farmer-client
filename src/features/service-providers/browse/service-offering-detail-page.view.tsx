"use client";

import { useEffect } from "react";
import { Image } from "@/components/app-image";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { ChevronRight, Map as MapIcon, MapPin } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { formatPrice } from "@/features/businesses/utils/marketplace-labels.utils";
import { useServiceOffering } from "@/features/service-providers/api/use-service-providers.api";
import {
  SERVICE_CATEGORY_CONFIG,
  isServiceCategoryPhase0,
  type ServiceCategoryPhase0,
} from "@/features/service-providers/service-category.registry";
import {
  serviceListPath,
  serviceMapPath,
  serviceOfferingDetailPath,
  serviceProviderPublicPath,
  serviceRequestPath,
} from "@/features/service-providers/service-providers.routes";
import {
  SERVICE_PRICING_BASIS_LABELS,
  resolveServicePrice,
  type ServicePricingBasis,
} from "@/features/service-providers/types";
import { resolveStorageUrl } from "@/features/profile/profile.utils";

type ServiceOfferingDetailPageViewProps = {
  category: ServiceCategoryPhase0;
};

export const ServiceOfferingDetailPageView = ({
  category,
}: ServiceOfferingDetailPageViewProps) => {
  const router = useRouter();
  const params = useParams<{ id?: string }>();
  const id = Number(params?.id);
  const { data, isLoading, isError } = useServiceOffering(
    Number.isFinite(id) ? id : 0,
  );

  useEffect(() => {
    if (!data) return;
    if (!isServiceCategoryPhase0(data.category)) return;
    if (data.category === category) return;
    router.replace(serviceOfferingDetailPath(data.category, data.id));
  }, [category, data, router]);

  const listHref = serviceListPath(category);
  const mapHref = serviceMapPath(category, data?.id);

  if (isLoading) {
    return (
      <div className="mx-auto max-w-md" dir="rtl">
        <Skeleton className="h-56 w-full" />
        <div className="space-y-3 p-4">
          <Skeleton className="h-7 w-2/3" />
          <Skeleton className="h-20 w-full rounded-2xl" />
        </div>
      </div>
    );
  }

  if (isError || !data) {
    return (
      <div className="mx-auto max-w-md p-6 text-center text-sm text-muted-foreground" dir="rtl">
        خدمت یافت نشد.
        <div className="mt-4 flex justify-center gap-2">
          <Button asChild variant="outline" className="rounded-xl">
            <Link href={listHref}>بازگشت به فهرست</Link>
          </Button>
        </div>
      </div>
    );
  }

  const effectiveCategory = isServiceCategoryPhase0(data.category)
    ? data.category
    : category;
  const cover = resolveStorageUrl(
    data.coverUrl ?? data.coverPath ?? data.media?.coverUrl,
  );
  const basis = data.pricingBasis
    ? SERVICE_PRICING_BASIS_LABELS[data.pricingBasis as ServicePricingBasis] ??
      data.pricingBasis
    : null;
  const requestHref = serviceRequestPath(effectiveCategory, {
    visibility: "DIRECT",
    targetBusinessId: data.businessId,
    targetOfferingId: data.id,
    title: `درخواست ${data.title}`,
  });
  const providerHref = data.business?.slug
    ? serviceProviderPublicPath(data.business.slug)
    : null;

  return (
    <div className="mx-auto min-h-dvh w-full max-w-md bg-muted/20 pb-28" dir="rtl">
      <header className="sticky top-0 z-20 flex items-center gap-2 border-b border-border/70 bg-background/95 px-3 py-3 backdrop-blur">
        <Link
          href={listHref}
          className="flex size-9 shrink-0 items-center justify-center rounded-full text-muted-foreground transition hover:bg-muted"
          aria-label="بازگشت"
        >
          <ChevronRight className="size-5" />
        </Link>
        <div className="min-w-0 flex-1">
          <h1 className="truncate text-[15px] font-bold">{data.title}</h1>
          <p className="text-[11px] text-muted-foreground">
            {SERVICE_CATEGORY_CONFIG[effectiveCategory].labelFa}
          </p>
        </div>
        <Link
          href={mapHref}
          className="flex size-9 shrink-0 items-center justify-center rounded-full border border-border bg-card transition hover:bg-muted"
          aria-label="نمایش روی نقشه"
        >
          <MapIcon className="size-4" />
        </Link>
      </header>

      <div className="relative h-56 w-full bg-muted">
        {cover ? (
          <Image
            src={cover}
            alt={data.title}
            fill
            unoptimized
            className="object-cover"
            sizes="(max-width: 28rem) 100vw, 28rem"
            priority
          />
        ) : (
          <div className="flex size-full items-center justify-center">
            <Image
              src={SERVICE_CATEGORY_CONFIG[effectiveCategory].iconSrc}
              alt=""
              width={64}
              height={64}
              className="object-contain opacity-30"
            />
          </div>
        )}
      </div>

      <div className="space-y-3 px-4 py-4">
        <div className="rounded-2xl border border-border/70 bg-card p-4 shadow-sm">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <h2 className="text-[16px] font-bold leading-snug">{data.title}</h2>
              {data.business?.name ? (
                providerHref ? (
                  <Link
                    href={providerHref}
                    className="mt-1 inline-block text-[12px] font-medium text-primary"
                  >
                    {data.business.name}
                  </Link>
                ) : (
                  <p className="mt-1 text-[12px] text-muted-foreground">
                    {data.business.name}
                  </p>
                )
              ) : null}
            </div>
            <span className="shrink-0 rounded-full bg-primary/10 px-2.5 py-1 text-[10px] font-semibold text-primary">
              {SERVICE_CATEGORY_CONFIG[effectiveCategory].shortLabelFa}
            </span>
          </div>

          <p className="mt-3 text-[15px] font-extrabold text-primary">
            {formatPrice(resolveServicePrice(data))}
            {basis ? (
              <span className="mr-1 text-[11px] font-medium text-muted-foreground">
                / {basis}
              </span>
            ) : null}
          </p>

          {(data.cityName || data.provinceName) && (
            <p className="mt-2 flex items-center gap-1.5 text-[12px] text-muted-foreground">
              <MapPin className="size-3.5 shrink-0" />
              {[data.cityName, data.provinceName].filter(Boolean).join("، ")}
            </p>
          )}
        </div>

        {data.description ? (
          <div className="rounded-2xl border border-border/70 bg-card p-4 shadow-sm">
            <h3 className="text-[13px] font-bold">توضیحات</h3>
            <p className="mt-2 whitespace-pre-wrap text-[13px] leading-7 text-muted-foreground">
              {data.description}
            </p>
          </div>
        ) : null}

        <div className="rounded-2xl border border-dashed border-primary/25 bg-primary/5 px-4 py-3 text-[12px] leading-6 text-muted-foreground">
          با «درخواست این خدمت» یک درخواست مستقیم به همین ارائه‌دهنده می‌فرستید تا
          پیشنهاد قیمت بدهد.
        </div>

        <div className="flex gap-2">
          <Button asChild variant="outline" className="flex-1 rounded-xl">
            <Link href={listHref}>فهرست</Link>
          </Button>
          <Button asChild variant="outline" className="flex-1 rounded-xl">
            <Link href={mapHref}>نقشه</Link>
          </Button>
        </div>
      </div>

      <div className="fixed inset-x-0 bottom-0 z-30 bg-gradient-to-t from-background via-background/95 to-transparent p-4 pt-8">
        <div className="mx-auto max-w-md">
          <Button
            asChild
            className="h-12 w-full rounded-2xl text-[14px] font-bold shadow-lg shadow-primary/25"
          >
            <Link href={requestHref}>درخواست این خدمت</Link>
          </Button>
        </div>
      </div>
    </div>
  );
};

"use client";

import { Image } from "@/components/app-image";
import Link from "next/link";
import { useMemo, useState } from "react";
import {
  // Building2,
  // ChevronLeft,
  ChevronRight,
  Loader2,
  MapPin,
  // Phone,
  Settings2,
  UserCheck,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  useEquipmentDetail,
  useUpdateEquipmentOffering,
} from "@/features/equipment/api/use-equipment.api";
import {
  AvailabilityBadge,
  EquipmentKindIcon,
} from "@/features/equipment/components/equipment-badges";
import { EquipmentRequestSheet } from "@/features/equipment/components/equipment-request-sheet.view";
import {
  EQUIPMENT_KIND_LABELS,
  EQUIPMENT_MODE_LABELS,
  OPERATION_TYPE_LABELS,
  PRICING_BASIS_LABELS,
} from "@/features/equipment/types";
import {
  equipmentListPath,
  equipmentMapPath,
} from "@/features/equipment/equipment-routes";
import { useMyBusinesses } from "@/features/businesses/api/use-my-business.api";
import { formatPrice } from "@/features/businesses/utils/marketplace-labels.utils";
import { resolveStorageUrl } from "@/features/profile/profile.utils";
import { useIsAuthenticated } from "@/hooks/use-is-authenticated";
import { cn } from "@/lib/utils";
import { useDurableDetailLoading } from "@/providers/durable-query-cache-provider";

export const EquipmentDetailPageView = ({ id }: { id: number }) => {
  const { data, isLoading } = useEquipmentDetail(id);
  const showLoading = useDurableDetailLoading(Boolean(data), isLoading);
  const [requestOpen, setRequestOpen] = useState(false);
  const [activeImage, setActiveImage] = useState(0);
  const isAuthenticated = useIsAuthenticated();
  const { data: myBusinesses = [] } = useMyBusinesses(isAuthenticated);
  const updateMutation = useUpdateEquipmentOffering();

  const isOwner = useMemo(
    () => Boolean(data && myBusinesses.some((business) => business.id === data.businessId)),
    [data, myBusinesses],
  );

  if (showLoading) {
    return (
      <div className="mx-auto max-w-md" dir="rtl">
        <Skeleton className="h-72 w-full" />
        <div className="space-y-4 p-5">
          <Skeleton className="h-8 w-2/3" />
          <Skeleton className="h-20 w-full rounded-2xl" />
          <Skeleton className="h-40 w-full rounded-2xl" />
        </div>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="mx-auto max-w-md p-6 text-center text-sm text-muted-foreground" dir="rtl">
        ماشین یافت نشد.
        <div className="mt-4">
          <Button asChild variant="outline">
            <Link href={equipmentListPath("DRONE")} replace>
              بازگشت به فهرست
            </Link>
          </Button>
        </div>
      </div>
    );
  }

  const gallery = (data.images ?? [])
    .map((image) => resolveStorageUrl(image.url ?? image.path))
    .filter((url): url is string => Boolean(url));
  const cover = gallery[activeImage] ?? resolveStorageUrl(data.coverImage) ?? gallery[0];

  const toggleAvailability = () => {
    const fd = new FormData();
    fd.append("isAvailable", String(!data.isAvailable));
    updateMutation.mutate({ id: data.id, formData: fd });
  };

  const listHref = equipmentListPath(data.equipmentKind);
  const isDrone = data.equipmentKind === "DRONE";

  return (
    <div className="mx-auto min-h-dvh w-full max-w-md bg-background pb-32" dir="rtl">
      {/* Hero */}
      <div className="relative h-80 w-full overflow-hidden bg-muted">
        {cover ? (
          <Image
            src={cover}
            alt={data.title}
            fill
            unoptimized
            className="object-cover"
            sizes="448px"
            priority
          />
        ) : (
          <div
            className={cn(
              "flex h-full items-center justify-center",
              isDrone
                ? "bg-gradient-to-br from-sky-100 to-sky-200 text-sky-600"
                : "bg-gradient-to-br from-amber-100 to-amber-200 text-amber-600",
            )}
          >
            <EquipmentKindIcon kind={data.equipmentKind} className="size-20 opacity-50" />
          </div>
        )}

        <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/10 to-black/25" />

        <Link
          href={listHref}
          replace
          className="absolute right-4 top-4 flex size-10 items-center justify-center rounded-full bg-white/15 text-white backdrop-blur-md transition hover:bg-white/25"
          aria-label="بازگشت"
        >
          <ChevronRight className="size-5" />
        </Link>

        <div className="absolute left-4 top-4">
          <AvailabilityBadge
            available={data.isAvailable}
            className="bg-white/90 px-2.5 py-1 text-[11px] shadow-lg backdrop-blur"
          />
        </div>

        {/* Title over image */}
        <div className="absolute inset-x-0 bottom-0 p-5 text-white">
          <div className="flex items-center gap-2">
            <span
              className={cn(
                "flex size-7 items-center justify-center rounded-full text-white shadow-lg",
                isDrone ? "bg-sky-500" : "bg-amber-500",
              )}
            >
              <EquipmentKindIcon kind={data.equipmentKind} className="size-4" />
            </span>
            <span className="text-[12px] font-medium text-white/90">
              {EQUIPMENT_KIND_LABELS[data.equipmentKind]}
              {data.distanceKm != null ? ` · ${data.distanceKm} کیلومتر از شما` : ""}
            </span>
          </div>
          <h1 className="mt-2 text-xl font-black leading-8 drop-shadow-sm">{data.title}</h1>
          {(data.brand || data.model || data.manufactureYear) && (
            <p className="mt-1 text-[12px] text-white/80">
              {[data.brand, data.model, data.manufactureYear].filter(Boolean).join(" · ")}
            </p>
          )}
        </div>
      </div>

      {/* Gallery thumbnails */}
      {gallery.length > 1 ? (
        <div className="scrollbar-none -mt-7 flex gap-2 overflow-x-auto px-5 pb-1">
          {gallery.map((url, index) => (
            <button
              key={url}
              type="button"
              onClick={() => setActiveImage(index)}
              className={cn(
                "relative size-14 shrink-0 overflow-hidden rounded-xl shadow-lg ring-2 transition",
                index === activeImage ? "ring-primary" : "ring-white",
              )}
            >
              <Image src={url} alt="" fill unoptimized className="object-cover" sizes="56px" />
            </button>
          ))}
        </div>
      ) : null}

      <div className="px-5">
        {/* Price */}
        <div className="flex items-end justify-between gap-3 py-5">
          <div>
            <p className="text-[11px] text-muted-foreground">هزینه خدمات</p>
            <p className="mt-1 text-2xl font-black text-primary">
              {formatPrice(data.priceRate)}
              <span className="mr-1.5 text-xs font-medium text-muted-foreground">
                / {PRICING_BASIS_LABELS[data.pricingBasis]}
              </span>
            </p>
          </div>
          <div className="flex flex-wrap justify-end gap-1.5">
            {(data.modes ?? []).map((mode) => (
              <span
                key={mode}
                className="rounded-full bg-muted px-2.5 py-1 text-[11px] font-medium text-foreground/70"
              >
                {EQUIPMENT_MODE_LABELS[mode]}
              </span>
            ))}
            {data.includesOperator ? (
              <span className="flex items-center gap-1 rounded-full bg-primary/10 px-2.5 py-1 text-[11px] font-medium text-primary">
                <UserCheck className="size-3" />
                با اپراتور
              </span>
            ) : null}
          </div>
        </div>

        {/* Owner strip */}
        {isOwner ? (
          <div className="mb-5 flex items-center gap-3 rounded-2xl bg-primary/5 p-3.5">
            <Settings2 className="size-4 shrink-0 text-primary" />
            <p className="min-w-0 flex-1 text-[12px] leading-5 text-muted-foreground">
              این ماشین متعلق به شماست — وضعیت را به‌روز نگه دارید.
            </p>
            <Button
              type="button"
              size="sm"
              variant={data.isAvailable ? "outline" : "default"}
              className="shrink-0 rounded-lg text-[11px]"
              onClick={toggleAvailability}
              disabled={updateMutation.isPending}
            >
              {updateMutation.isPending ? (
                <Loader2 className="size-3.5 animate-spin" />
              ) : data.isAvailable ? (
                "مشغول شدم"
              ) : (
                "آماده‌ام"
              )}
            </Button>
            <Button asChild size="sm" variant="ghost" className="shrink-0 rounded-lg text-[11px]">
              <Link href={`/equipment/${data.id}/upgrade`}>ارتقاء</Link>
            </Button>
            <Button asChild size="sm" variant="ghost" className="shrink-0 rounded-lg text-[11px]">
              <Link href={`/equipment/${data.id}/edit`}>ویرایش</Link>
            </Button>
            {/* Hidden until business APIs are ready
            <Button asChild size="sm" variant="ghost" className="shrink-0 rounded-lg text-[11px]">
              <Link href={`/profile/business/${data.businessId}`}>پنل</Link>
            </Button>
            */}
          </div>
        ) : null}

        {/* Specs */}
        <section className="border-t border-border/60 py-5">
          <h2 className="text-[14px] font-bold">مشخصات ماشین</h2>
          <div className="mt-3 grid grid-cols-2 gap-2">
            {isDrone ? (
              <>
                <SpecTile label="ساعات پرواز" value={data.droneFlightHours} />
                <SpecTile label="ظرفیت بار" value={data.payloadKg} unit="کیلوگرم" />
                <SpecTile label="مخزن" value={data.tankCapacityL} unit="لیتر" />
                <SpecTile label="پوشش" value={data.coverageHectaresPerHour} unit="هکتار/ساعت" />
              </>
            ) : (
              <>
                <SpecTile label="ساعات کارکرد" value={data.operatingHours} />
                <SpecTile label="قدرت موتور" value={data.horsepower} unit="اسب بخار" />
                <SpecTile label="عرض هد" value={data.headerWidthM} unit="متر" />
                <SpecTile label="ظرفیت دانه" value={data.grainCapacityKg} unit="کیلوگرم" />
              </>
            )}
          </div>

          {isDrone && (data.operationTypes?.length ?? 0) > 0 ? (
            <div className="mt-4">
              <p className="text-[11px] text-muted-foreground">نوع عملیات</p>
              <div className="mt-1.5 flex flex-wrap gap-1.5">
                {(data.operationTypes ?? []).map((op) => (
                  <span
                    key={op}
                    className="rounded-full border border-sky-200 bg-sky-50 px-2.5 py-1 text-[11px] font-medium text-sky-700"
                  >
                    {OPERATION_TYPE_LABELS[op]}
                  </span>
                ))}
              </div>
            </div>
          ) : null}

          {!isDrone && (data.supportedCrops?.length ?? 0) > 0 ? (
            <div className="mt-4">
              <p className="text-[11px] text-muted-foreground">محصولات قابل برداشت</p>
              <div className="mt-1.5 flex flex-wrap gap-1.5">
                {(data.supportedCrops ?? []).map((crop) => (
                  <span
                    key={crop}
                    className="rounded-full border border-amber-200 bg-amber-50 px-2.5 py-1 text-[11px] font-medium text-amber-700"
                  >
                    {crop}
                  </span>
                ))}
              </div>
            </div>
          ) : null}

          {data.certificationNotes ? (
            <p className="mt-4 text-[12px] leading-6 text-muted-foreground">
              <span className="font-semibold text-foreground">مجوز / گواهی: </span>
              {data.certificationNotes}
            </p>
          ) : null}
        </section>

        {/* Description */}
        {data.description ? (
          <section className="border-t border-border/60 py-5">
            <h2 className="text-[14px] font-bold">توضیحات</h2>
            <p className="mt-2 whitespace-pre-wrap text-[13px] leading-7 text-muted-foreground">
              {data.description}
            </p>
          </section>
        ) : null}

        {/* Location */}
        <section className="border-t border-border/60 py-5">
          <div className="flex items-center justify-between gap-3">
            <div className="flex min-w-0 items-center gap-2.5">
              <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-muted text-foreground/60">
                <MapPin className="size-4" />
              </span>
              <div className="min-w-0">
                <p className="truncate text-[13px] font-semibold">
                  {[data.cityName, data.provinceName].filter(Boolean).join("، ") || "موقعیت ثبت شده"}
                </p>
                {data.serviceRadiusKm ? (
                  <p className="text-[11px] text-muted-foreground">
                    شعاع سرویس‌دهی {data.serviceRadiusKm} کیلومتر
                  </p>
                ) : null}
              </div>
            </div>
            <Button asChild variant="outline" size="sm" className="shrink-0 rounded-full text-[11px]">
              <Link href={equipmentMapPath(data.equipmentKind, data.id)}>روی نقشه</Link>
            </Button>
          </div>
        </section>

        {/* Hidden until business APIs are ready
        {data.businessSlug ? (
          <section className="border-t border-border/60 py-5">
            <Link
              href={`/businesses/${data.businessSlug}`}
              className="group flex items-center gap-3"
            >
              <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-primary/15 to-primary/5 text-primary">
                <Building2 className="size-5" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-[11px] text-muted-foreground">تأمین‌کننده</span>
                <span className="block truncate text-[14px] font-bold transition group-hover:text-primary">
                  {data.businessName}
                </span>
                {data.businessPhone ? (
                  <span
                    className="mt-0.5 flex items-center gap-1 text-[11px] text-muted-foreground"
                    dir="ltr"
                  >
                    <Phone className="size-3" />
                    {data.businessPhone}
                  </span>
                ) : null}
              </span>
              <ChevronLeft className="size-4 shrink-0 text-muted-foreground/40 transition group-hover:-translate-x-0.5 group-hover:text-primary" />
            </Link>
          </section>
        ) : null}
        */}
      </div>

      {/* CTA */}
      {!isOwner ? (
        <div className="fixed inset-x-0 bottom-0 z-30 bg-gradient-to-t from-background via-background/95 to-transparent p-4 pt-8">
          <div className="mx-auto max-w-md">
            <Button
              className="h-12 w-full rounded-2xl text-[14px] font-bold shadow-lg shadow-primary/25"
              onClick={() => setRequestOpen(true)}
            >
              درخواست همین دستگاه
            </Button>
          </div>
        </div>
      ) : null}

      <EquipmentRequestSheet
        open={requestOpen}
        onOpenChange={setRequestOpen}
        equipmentKind={data.equipmentKind}
        targetBusinessId={data.businessId}
        targetOfferingId={data.id}
        visibility="DIRECT"
        defaultTitle={`درخواست ${data.title}`}
      />
    </div>
  );
};

const SpecTile = ({
  label,
  value,
  unit,
}: {
  label: string;
  value?: string | number | null;
  unit?: string;
}) => (
  <div className="rounded-2xl bg-muted/50 px-3.5 py-3">
    <p className="text-[10px] text-muted-foreground">{label}</p>
    <p className="mt-1 text-[15px] font-bold tabular-nums">
      {value ?? "—"}
      {value != null && unit ? (
        <span className="mr-1 text-[10px] font-normal text-muted-foreground">{unit}</span>
      ) : null}
    </p>
  </div>
);

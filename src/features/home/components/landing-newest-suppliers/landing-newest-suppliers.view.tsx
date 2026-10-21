"use client";

import { BadgeCheck, ChevronLeft } from "lucide-react";
import { FreeMode } from "swiper/modules";
import { Swiper, SwiperSlide } from "swiper/react";

import "swiper/css";
import "swiper/css/free-mode";

import { Link } from "@/components/link";
import { LandingSectionHeader } from "@/features/home/components/landing-section-header.view";
import { LandingNewestSuppliersShimmer } from "@/features/home/components/landing-shimmers";
import { cn } from "@/lib/utils";

import {
  useLandingNewestSuppliers,
  type LandingNewestSupplier,
  type LandingNewestSupplierKind,
} from "@/features/home/components/landing-newest-suppliers/api/use-landing-newest-suppliers.api";

const KIND_TONE: Record<
  LandingNewestSupplierKind,
  { avatar: string; catalog: string }
> = {
  PRODUCT: {
    avatar: "border-emerald-200 bg-emerald-50 text-emerald-800",
    catalog: "border-emerald-200/60 bg-emerald-50 text-emerald-800 hover:bg-emerald-100",
  },
  INPUTS: {
    avatar: "border-emerald-200 bg-emerald-50 text-emerald-800",
    catalog: "border-emerald-200/60 bg-emerald-50 text-emerald-800 hover:bg-emerald-100",
  },
  EQUIPMENT: {
    avatar: "border-blue-200 bg-blue-50 text-blue-800",
    catalog: "border-blue-200 bg-blue-50 text-blue-800 hover:bg-blue-100",
  },
};

const ListingPhoto = ({ src, title, className }: { src: string | null; title: string; className?: string }) => (
  <span className={cn("relative block overflow-hidden bg-muted", className)}>
    {src ? (
      // eslint-disable-next-line @next/next/no-img-element
      <img src={src} alt="" className="size-full object-cover" />
    ) : (
      <span className="flex size-full items-center justify-center bg-linear-to-br from-emerald-50 to-emerald-100 text-sm font-black text-emerald-800">
        {title.slice(0, 1)}
      </span>
    )}
  </span>
);

const PriceLine = ({ label }: { label: string }) => {
  const suffix = " تومان";
  const hasToman = label.endsWith(suffix);
  const amount = hasToman ? label.slice(0, -suffix.length) : label;
  return (
    <span
      className={cn(
        "flex min-w-0 items-baseline gap-0.5 whitespace-nowrap",
        !hasToman && "w-full justify-center text-center",
      )}
    >
      <span
        className={cn(
          "truncate text-[11px] tabular-nums",
          hasToman ? "font-black text-primary" : "font-extrabold text-sky-800",
        )}
      >
        {amount}
      </span>
      {hasToman ? (
        <span className="shrink-0 text-[9px] font-semibold text-primary/80">تومان</span>
      ) : null}
    </span>
  );
};

const SupplierCard = ({ stall }: { stall: LandingNewestSupplier }) => {
  const tone = KIND_TONE[stall.kind] ?? KIND_TONE.PRODUCT;
  const catalogCount = stall.listingCount || stall.listings.length;
  return (
    <article className="flex h-full w-full flex-col justify-between rounded-2xl border border-gray-200/90 bg-white p-2.5 shadow-[0_1px_2px_rgba(0,0,0,0.04)]">
      <div className="mb-2 flex items-start justify-between gap-2">
        <div className="flex min-w-0 items-center gap-2">
          <span className="relative shrink-0">
            <span className={cn("flex size-11 items-center justify-center overflow-hidden rounded-lg border text-base font-bold", tone.avatar)}>
              {stall.logoUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={stall.logoUrl} alt="" className="size-full object-cover" />
              ) : (
                stall.name.slice(0, 1)
              )}
            </span>
            <span className="absolute -right-1 -bottom-1 flex items-center justify-center rounded-full border border-white bg-emerald-600 p-0.5 text-white">
              <BadgeCheck className="size-2.5" />
            </span>
          </span>
          <div className="min-w-0 text-right">
            <div className="flex items-center gap-1.5">
              <span className="truncate text-[13px] font-bold text-gray-900">{stall.name}</span>
              <span className="shrink-0 rounded-md border border-emerald-200 bg-emerald-50 px-1.5 py-0.5 text-[8px] font-bold text-emerald-700">
                تأیید رسمی
              </span>
            </div>
            <div className="mt-1 flex flex-wrap items-center gap-1 text-[11px] leading-4 text-gray-600">
              {stall.cityName ? (
                <>
                  <span className="truncate">{stall.cityName}</span>
                  <span>•</span>
                </>
              ) : null}
              <span className="truncate">تأمین‌کننده {stall.kindLabel}</span>
              {stall.averageScore != null ? (
                <>
                  <span>•</span>
                  <span className="font-bold text-amber-600">★ {stall.averageScore.toLocaleString("fa-IR")}</span>
                </>
              ) : null}
              {(stall.reviewCount ?? 0) > 0 ? (
                <span className="text-gray-400">({stall.reviewCount.toLocaleString("fa-IR")} نظر)</span>
              ) : (
                <span className="text-gray-400">بدون نظر</span>
              )}
            </div>
          </div>
        </div>
        <Link
          href={stall.href}
          className="mt-0.5 flex shrink-0 items-center text-[11px] font-bold whitespace-nowrap text-emerald-700 hover:text-emerald-800"
        >
          
          <ChevronLeft className="size-3.5" />
        </Link>
      </div>

      <div className="mb-2 grid grid-cols-3 items-stretch gap-2">
        {stall.listings.map((item) => (
          <div key={item.id} className="flex h-full min-w-0 flex-col overflow-hidden rounded-xl border border-gray-200 bg-white">
            <ListingPhoto src={item.imageUrl} title={item.title} className="h-16 w-full shrink-0 bg-gray-50" />
            <div className="flex min-w-0 flex-1 flex-col justify-between gap-1 px-1.5 py-1.5">
              <span className="truncate text-[11px] leading-4 font-bold text-gray-900">{item.title}</span>
              {item.priceLabel?.trim() ? (
                <div className="min-w-0">
                  <PriceLine label={item.priceLabel} />
                </div>
              ) : null}
            </div>
          </div>
        ))}
      </div>

      <div className="flex items-center gap-2 border-t border-gray-100 pt-2">
        <Link
          href={stall.href}
          className={cn(
            "flex min-h-9 flex-1 items-center justify-center rounded-xl border px-2 py-2 text-center text-[11px] leading-tight font-bold transition active:scale-95",
            tone.catalog,
          )}
        >
          مشاهده کاتالوگ ({catalogCount.toLocaleString("fa-IR")} کالا)
        </Link>
        <Link
          href={stall.href}
          className="flex min-h-9 flex-1 items-center justify-center rounded-xl bg-emerald-600 px-2 py-2 text-center text-xs leading-tight font-bold text-white shadow-xs transition hover:bg-emerald-700 active:scale-95"
        >
          استعلام قیمت 
        </Link>
      </div>
    </article>
  );
};

export const LandingNewestSuppliers = () => {
  const { data: items = [], isLoading } = useLandingNewestSuppliers();

  if (isLoading) return <LandingNewestSuppliersShimmer />;
  if (items.length === 0) return null;

  return (
    <section aria-label="جدیدترین تأمین‌کنندگان معتبر" className="mx-auto w-full max-w-md py-3">
      <LandingSectionHeader title="جدیدترین تأمین‌کنندگان معتبر" />
      <div className="mt-3 overflow-x-clip px-3">
        <Swiper
          modules={[FreeMode]}
          dir="rtl"
          freeMode={{ enabled: true, momentumRatio: 0.65 }}
          spaceBetween={12}
          slidesPerView={1.12}
          className="overflow-visible! [&_.swiper-wrapper]:items-stretch"
        >
          {items.map((stall) => (
            <SwiperSlide key={`${stall.kind}:${stall.id}`} className="flex! h-auto!">
              <div className="flex h-full w-full pb-1">
                <SupplierCard stall={stall} />
              </div>
            </SwiperSlide>
          ))}
        </Swiper>
      </div>
    </section>
  );
};

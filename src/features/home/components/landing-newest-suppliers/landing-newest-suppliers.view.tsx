"use client";

import { BadgeCheck, ChevronLeft, MapPin } from "lucide-react";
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

const KIND_TONE: Record<LandingNewestSupplierKind, { chip: string; ring: string; wash: string }> = {
  PRODUCT: {
    chip: "bg-emerald-50 text-emerald-800 ring-emerald-200",
    ring: "ring-emerald-200",
    wash: "from-emerald-50/80",
  },
  INPUTS: {
    chip: "bg-amber-50 text-amber-800 ring-amber-200",
    ring: "ring-amber-200",
    wash: "from-amber-50/80",
  },
  EQUIPMENT: {
    chip: "bg-sky-50 text-sky-800 ring-sky-200",
    ring: "ring-sky-200",
    wash: "from-sky-50/80",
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

const SupplierCard = ({ stall }: { stall: LandingNewestSupplier }) => {
  const tone = KIND_TONE[stall.kind] ?? KIND_TONE.PRODUCT;
  const single = stall.listings.length === 1;
  return (
    <Link
      href={stall.href}
      className="group flex h-full w-full flex-col rounded-[1.35rem] border border-border/70 bg-white p-3 shadow-[0_8px_24px_-16px_rgba(15,23,42,0.45)] transition duration-200 hover:-translate-y-0.5 hover:border-emerald-200 hover:shadow-[0_16px_32px_-18px_rgba(16,185,129,0.55)]"
    >
      <span className="flex items-center gap-2.5">
        <span className="relative shrink-0">
          <span className={cn("flex size-12 items-center justify-center overflow-hidden rounded-2xl bg-white ring-1", tone.ring)}>
            {stall.logoUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={stall.logoUrl} alt="" className="size-full object-cover" />
            ) : (
              <span className="text-base font-black text-emerald-800">{stall.name.slice(0, 1)}</span>
            )}
          </span>
          <span className="absolute -end-1 -bottom-1 flex size-[18px] items-center justify-center rounded-full bg-emerald-600 text-white ring-2 ring-white">
            <BadgeCheck className="size-3" />
          </span>
        </span>
        <span className="min-w-0 flex-1">
          <span className="block truncate text-[13px] leading-5 font-black text-foreground">{stall.name}</span>
          <span className="mt-1 flex items-center gap-1.5">
            <span className={cn("rounded-full px-2 py-0.5 text-[10px] font-bold ring-1", tone.chip)}>{stall.kindLabel}</span>
            {stall.cityName ? (
              <span className="inline-flex min-w-0 items-center gap-0.5 text-[10px] text-muted-foreground">
                <MapPin className="size-3 shrink-0" />
                <span className="truncate">{stall.cityName}</span>
              </span>
            ) : null}
          </span>
        </span>
        <ChevronLeft className="size-4 shrink-0 text-emerald-700/70 transition group-hover:text-emerald-700" />
      </span>

      {single ? (
        <span className={cn("mt-3 flex flex-1 items-stretch gap-2.5 rounded-2xl bg-linear-to-l p-1.5 to-transparent", tone.wash)}>
          <ListingPhoto src={stall.listings[0]!.imageUrl} title={stall.listings[0]!.title} className="w-16 shrink-0 self-stretch rounded-xl" />
          <span className="min-w-0 flex-1 py-0.5">
            <span className="block truncate text-xs font-bold text-foreground">{stall.listings[0]!.title}</span>
            <span className="mt-1 block text-[12px] font-extrabold text-emerald-700">{stall.listings[0]!.priceLabel}</span>
            {stall.listings[0]!.qtyLabel ? (
              <span className="mt-1 inline-flex rounded-md bg-white/80 px-1.5 py-0.5 text-[10px] text-muted-foreground ring-1 ring-border/60">
                {stall.listings[0]!.qtyLabel}
              </span>
            ) : null}
          </span>
        </span>
      ) : (
        <span
          className={cn(
            "mt-3 grid gap-1.5 rounded-2xl bg-linear-to-b p-1.5 to-transparent",
            tone.wash,
            stall.listings.length === 2 ? "grid-cols-2" : "grid-cols-3",
          )}
        >
          {stall.listings.map((item) => (
            <span key={item.id} className="flex min-w-0 flex-col rounded-xl bg-white p-1 ring-1 ring-border/60">
              <ListingPhoto src={item.imageUrl} title={item.title} className="h-16 rounded-lg" />
              <span className="mt-1 truncate px-0.5 text-[10px] font-bold text-foreground">{item.title}</span>
              <span className="truncate px-0.5 pb-0.5 text-[10px] font-extrabold text-emerald-700">{item.priceLabel}</span>
            </span>
          ))}
        </span>
      )}
    </Link>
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

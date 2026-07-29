"use client";

import { useEffect, useRef, useState } from "react";
import { Image } from "@/components/app-image";
import Link from "next/link";
import { ChevronLeft, MapPin } from "lucide-react";
import { FreeMode } from "swiper/modules";
import { Swiper, SwiperSlide } from "swiper/react";

import { SPECIAL_SALE_MESH_BG } from "@/features/special-sales/special-sale-section-background";
import { SpecialSaleTimeRemaining } from "@/features/special-sales/components/special-sale-time-remaining.view";
import { Shimmer } from "@/components/ui/shimmer";

import "swiper/css";
import "swiper/css/free-mode";

export type SpecialSalesStripItem = {
  id: number;
  title: string;
  coverImageUrl: string;
  cityName: string | null;
  priceLabel: string | null;
  discountedPriceLabel: string | null;
  discountPercent: number | null;
  href: string;
  promotionUntil?: string | null;
};

type SpecialSalesStripProps = {
  items: SpecialSalesStripItem[];
  seeAllHref: string;
  isLoading?: boolean;
};

const SWIPER_GAP = 8;
const LARGE_SLIDES_PER_VIEW = 1.4;

/**
 * Special-sales strip for /ads and /products — styled like avalkeshavarz-4
 * (`SpecialSalesSection` with `fullBleed` + `large`).
 */
export const SpecialSalesStrip = ({
  items,
  seeAllHref,
  isLoading = false,
}: SpecialSalesStripProps) => {
  const sectionRef = useRef<HTMLDivElement | null>(null);
  const [isInView, setIsInView] = useState(false);
  const [hasAnimated, setHasAnimated] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    const node = sectionRef.current;
    if (!node) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting && !hasAnimated) {
          setIsInView(true);
          setHasAnimated(true);
        }
      },
      { threshold: 0.15, rootMargin: "0px" },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [hasAnimated]);

  if (!isLoading && items.length === 0) return null;

  return (
    <div
      ref={sectionRef}
      className="min-w-0 w-full overflow-hidden pb-2 pt-0"
      style={SPECIAL_SALE_MESH_BG}
    >
      <div className="flex flex-col gap-2.5 px-3 pb-3 pt-0.5">
        <header
          dir="rtl"
          className="grid grid-cols-[1fr_auto] items-center gap-2 pt-2"
        >
          <div className="min-w-0 text-right">
            <h2 className="text-[14px] font-bold leading-tight text-gray-900">
              🔥 پیشنهادات منتخب اول کشاورز 🔥
            </h2>
            <p className="mt-0.5 text-[11px] leading-tight text-gray-500">
              بهترین فرصت‌های معامله امروز
            </p>
          </div>

          <Link
            href={seeAllHref}
            dir="ltr"
            className="inline-flex h-8 shrink-0 items-center gap-0.5 rounded-full bg-white px-3 text-[11px] font-semibold text-[#166534] shadow-[0_1px_3px_rgba(0,0,0,0.07)] transition-colors hover:bg-gray-50"
          >
            <ChevronLeft size={13} strokeWidth={2.5} className="shrink-0" />
            <span className="whitespace-nowrap" dir="rtl">
              همه ویژه‌ها
            </span>
          </Link>
        </header>

        <div className="min-w-0 w-full overflow-x-hidden">
          {isLoading ? (
            <SpecialSalesStripShimmerCards />
          ) : (
            <Swiper
              modules={[FreeMode]}
              spaceBetween={SWIPER_GAP}
              slidesPerView={LARGE_SLIDES_PER_VIEW}
              freeMode={{
                enabled: true,
                sticky: false,
                momentumBounce: true,
              }}
              onSlideChange={(swiper) => setActiveIndex(swiper.activeIndex)}
              onSnapIndexChange={(swiper) => setActiveIndex(swiper.activeIndex)}
              className="!w-full !max-w-full"
              style={{ width: "100%", maxWidth: "100%" }}
            >
              {items.map((item, index) => (
                <SwiperSlide key={item.id}>
                  <SpecialSaleHorizontalCard
                    item={item}
                    isInView={isInView}
                    index={index}
                    isActive={index === activeIndex}
                  />
                </SwiperSlide>
              ))}
              <SwiperSlide>
                <Link
                  href={seeAllHref}
                  className="flex h-[124px] flex-col items-center justify-center rounded-lg border border-dashed border-rose-200/70 bg-white px-2 text-center shadow-sm transition-colors hover:border-rose-300 hover:bg-rose-50/30"
                >
                  <div className="mb-1 flex h-12 w-12 items-center justify-center rounded-full bg-gradient-to-br from-rose-500 to-orange-500 shadow-md">
                    <ChevronLeft size={24} className="text-white" />
                  </div>
                  <span className="text-sm font-bold text-gray-700">
                    مشاهده همه
                  </span>
                  <span className="text-xs text-gray-500">فروش‌های ویژه</span>
                </Link>
              </SwiperSlide>
            </Swiper>
          )}
        </div>
      </div>
    </div>
  );
};

const SpecialSaleHorizontalCard = ({
  item,
  isInView,
  index,
  isActive,
}: {
  item: SpecialSalesStripItem;
  isInView: boolean;
  index: number;
  isActive: boolean;
}) => {
  const hasDiscount =
    item.discountPercent != null && item.discountedPriceLabel != null;

  return (
    <Link
      href={item.href}
      className={`group flex h-[124px] w-full gap-2 rounded-lg border bg-white p-2 shadow-sm transition-all duration-200 hover:border-rose-200 hover:shadow-md ${
        isActive ? "border-rose-200 ring-1 ring-rose-100" : "border-gray-100"
      }`}
      style={{
        opacity: isInView ? 1 : 0,
        transform: isInView ? "translateX(0)" : "translateX(12px)",
        transition: `all 0.35s ease-out ${index * 0.06}s`,
      }}
    >
      <div className="relative h-[96px] w-[96px] shrink-0 overflow-hidden rounded-sm bg-gray-100">
        {item.discountPercent != null ? (
          <div className="absolute left-1 top-1 z-10 rounded bg-rose-500 px-2 py-0.5 text-[10px] font-bold text-white shadow">
            {item.discountPercent}%
          </div>
        ) : null}
        <Image
          src={item.coverImageUrl}
          alt={item.title}
          fill
          aboveFold={index === 0}
          className="object-cover transition-transform duration-300 group-hover:scale-105"
          sizes="96px"
        />
        {item.promotionUntil ? (
          <div className="absolute inset-x-0 bottom-0 z-10 bg-gradient-to-t from-black/75 via-black/45 to-transparent px-1 pb-0.5 pt-2">
            <SpecialSaleTimeRemaining
              until={item.promotionUntil}
              className="block text-center font-medium leading-none text-white"
            />
          </div>
        ) : null}
      </div>

      <div className="flex min-w-0 flex-1 flex-col justify-between py-0.5">
        <h3 className="line-clamp-2 text-[13px] font-semibold leading-6 text-gray-800">
          {item.title}
        </h3>

        {item.cityName ? (
          <div className="flex items-center gap-0.5">
            <MapPin size={11} className="shrink-0 text-gray-400" />
            <span className="line-clamp-1 text-[10px] text-gray-500">
              {item.cityName}
            </span>
          </div>
        ) : (
          <span className="h-[14px]" />
        )}

        <div className="flex items-end justify-between gap-1">
          <div className="min-w-0">
            {hasDiscount ? (
              <>
                {item.priceLabel ? (
                  <p className="text-[9px] leading-none text-gray-400 line-through">
                    {item.priceLabel}
                  </p>
                ) : null}
                <p className="text-[14px] font-bold leading-tight text-red-600">
                  {item.discountedPriceLabel}
                  <span className="mr-0.5 text-[9px] font-medium text-red-600">
                    تومان
                  </span>
                </p>
              </>
            ) : item.priceLabel ? (
              <p className="text-[14px] font-bold text-red-600">
                {item.priceLabel}
                <span className="mr-0.5 text-[9px] font-medium text-red-600">
                  تومان
                </span>
              </p>
            ) : (
              <p className="text-[12px] font-medium text-red-600">توافقی</p>
            )}
          </div>
         
        </div>
        <p className="shrink-0 text-[11px] font-medium text-muted-foreground text-left">
            مشاهده
            <ChevronLeft size={14} className="mr-0.5 inline" />
          </p>
      </div>
    </Link>
  );
};

const SpecialSalesStripShimmerCards = () => {
  const skeletonWidth = `calc((100% - ${SWIPER_GAP}px) / ${LARGE_SLIDES_PER_VIEW})`;
  return (
    <div className="flex gap-2 overflow-hidden" aria-hidden>
      {[0, 1].map((index) => (
        <div
          key={index}
          className="flex h-[124px] shrink-0 gap-2 rounded-lg border border-gray-100 bg-white p-2 shadow-sm"
          style={{ width: skeletonWidth }}
        >
          <Shimmer className="h-[96px] w-[96px] shrink-0 rounded-sm" />
          <div className="flex flex-1 flex-col justify-center gap-2 py-1">
            <Shimmer className="h-3 w-full" />
            <Shimmer className="h-3 w-4/5" />
            <Shimmer className="h-4 w-2/3" />
          </div>
        </div>
      ))}
    </div>
  );
};

export const SpecialSalesStripShimmer = () => (
  <div
    className="min-w-0 w-full overflow-hidden pb-2 pt-0"
    style={SPECIAL_SALE_MESH_BG}
    aria-hidden
  >
    <div className="flex flex-col gap-2.5 px-3 pb-3 pt-0.5">
      <header
        dir="rtl"
        className="grid grid-cols-[1fr_auto] items-center gap-2 pt-2"
      >
        <div className="space-y-1.5 text-right">
          <Shimmer className="h-4 w-48" />
          <Shimmer className="h-3 w-36" />
        </div>
        <Shimmer className="h-8 w-24 rounded-full" />
      </header>
      <SpecialSalesStripShimmerCards />
    </div>
  </div>
);

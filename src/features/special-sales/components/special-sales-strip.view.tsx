"use client";

import { useEffect, useRef, useState } from "react";
import { ListingImage } from "@/components/app-image";
import Link from "next/link";
import { ChevronLeft, MapPin } from "lucide-react";
import { Autoplay } from "swiper/modules";
import { Swiper, SwiperSlide } from "swiper/react";
import type { Swiper as SwiperType } from "swiper";

// import { SPECIAL_SALE_MESH_BG } from "@/features/special-sales/special-sale-section-background";
import { usePromotionStyleBadges } from "@/features/special-sales/api/use-promotion-style-badges.api";
import {
  getPromotionStyleBadgeOption,
  type PromotionStyleBadgeOption,
} from "@/features/special-sales/promotion-style-badge";
import { normalizeProcessStatus } from "@/features/products/utils/process-status";
import { Shimmer } from "@/components/ui/shimmer";
import { cn } from "@/lib/utils";

import "swiper/css";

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
  promotionStyleBadge?: string | null;
  weightLabel?: string | null;
  processStatus?: string | null;
  processStatusLabel?: string | null;
  processStatusLabelClass?: string | null;
  plainMetaBar?: boolean;
  imageBadgeLabel?: string | null;
  imageBadgeClassName?: string | null;
  weightLabelClass?: string | null;
  metaBarClass?: string | null;
  metaBarWithMapPin?: boolean;
};

type SpecialSalesStripProps = {
  items: SpecialSalesStripItem[];
  seeAllHref: string;
  isLoading?: boolean;
  title?: string;
  subtitle?: string;
  seeAllLabel?: string;
};

const SWIPER_GAP = 8;
const LARGE_SLIDES_PER_VIEW = 2.15;
const CARD_IMAGE_HEIGHT = 128;

/**
 * Special-sales strip for /ads and /products — matches agro marketplace mock.
 */
export const SpecialSalesStrip = ({
  items,
  seeAllHref,
  isLoading = false,
  title = "🔥 پیشنهادات منتخب اول کشاورز 🔥",
  subtitle = "بهترین فرصت‌های معامله امروز",
  seeAllLabel = "همه ویژه‌ها",
}: SpecialSalesStripProps) => {
  const sectionRef = useRef<HTMLDivElement | null>(null);
  const returnTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const autoplayFinishedRef = useRef(false);
  const [swiper, setSwiper] = useState<SwiperType | null>(null);
  const [isInView, setIsInView] = useState(false);
  const [isSectionVisible, setIsSectionVisible] = useState(false);
  const [hasAnimated, setHasAnimated] = useState(false);
  /** After one pass to the end + snap-back, never autoplay again. */
  const [autoplayFinished, setAutoplayFinished] = useState(false);
  const { options: badgeOptions } = usePromotionStyleBadges();
  const itemsKey = items.map((item) => item.id).join("-");
  const [prevItemsKey, setPrevItemsKey] = useState(itemsKey);

  if (itemsKey !== prevItemsKey) {
    setPrevItemsKey(itemsKey);
    setAutoplayFinished(false);
  }

  useEffect(() => {
    autoplayFinishedRef.current = false;
    if (returnTimerRef.current) {
      clearTimeout(returnTimerRef.current);
      returnTimerRef.current = null;
    }
  }, [itemsKey]);

  useEffect(() => {
    const node = sectionRef.current;
    if (!node) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        const visible = Boolean(entry?.isIntersecting);
        setIsSectionVisible(visible);
        if (visible && !hasAnimated) {
          setIsInView(true);
          setHasAnimated(true);
        }
      },
      { threshold: 0.15, rootMargin: "0px" },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [hasAnimated]);

  useEffect(() => {
    return () => {
      if (returnTimerRef.current) clearTimeout(returnTimerRef.current);
    };
  }, []);

  const slideCount = items.length + 1;
  const enableAutoplay =
    !autoplayFinished && slideCount > LARGE_SLIDES_PER_VIEW;

  useEffect(() => {
    if (!swiper?.autoplay || !enableAutoplay) return;
    if (isSectionVisible) {
      swiper.autoplay.start();
    } else {
      swiper.autoplay.stop();
    }
  }, [swiper, isSectionVisible, enableAutoplay]);

  const handleReachEnd = (instance: SwiperType) => {
    if (autoplayFinishedRef.current) return;
    if (slideCount <= LARGE_SLIDES_PER_VIEW) return;
    autoplayFinishedRef.current = true;
    instance.autoplay?.stop();
    if (returnTimerRef.current) clearTimeout(returnTimerRef.current);
    returnTimerRef.current = setTimeout(() => {
      instance.slideTo(0, 450);
      instance.autoplay?.stop();
      setAutoplayFinished(true);
    }, 2500);
  };

  if (!isLoading && items.length === 0) return null;

  return (
    <div
      ref={sectionRef}
      className="min-w-0 w-full overflow-hidden border-y border-gray-100 pb-1.5 pt-0"
      // style={SPECIAL_SALE_MESH_BG}
    >
      <div className="flex flex-col gap-1.5 px-3 pb-2 pt-0">
        <header
          dir="rtl"
          className="grid grid-cols-[1fr_auto] items-center gap-2 pt-1.5"
        >
          <div className="min-w-0 text-right">
            <h2 className="text-xs font-bold leading-tight text-gray-900">
              {title}
            </h2>
            <p className="mt-0.5 text-[10px] leading-tight text-gray-500">
              {subtitle}
            </p>
          </div>

          <Link
            href={seeAllHref}
            dir="ltr"
            className="inline-flex h-7 shrink-0 items-center gap-0.5 rounded-full border border-[#009688] px-3 text-[10px] font-semibold text-[#009688] transition-colors hover:bg-[#009688]/5"
          >
            <ChevronLeft size={12} strokeWidth={2.5} className="shrink-0" />
            <span className="whitespace-nowrap" dir="rtl">
              {seeAllLabel}
            </span>
          </Link>
        </header>

        <div className="min-w-0 w-full overflow-x-hidden">
          {isLoading ? (
            <SpecialSalesStripShimmerCards />
          ) : (
            <Swiper
              key={itemsKey}
              modules={[Autoplay]}
              dir="rtl"
              grabCursor
              spaceBetween={SWIPER_GAP}
              slidesPerView={LARGE_SLIDES_PER_VIEW}
              loop={false}
              speed={450}
              onSwiper={setSwiper}
              onReachEnd={handleReachEnd}
              autoplay={
                enableAutoplay
                  ? {
                      delay: 3200,
                      disableOnInteraction: false,
                      pauseOnMouseEnter: true,
                      stopOnLastSlide: true,
                    }
                  : false
              }
              className="special-sales-strip-swiper !w-full !max-w-full"
              style={{ width: "100%", maxWidth: "100%" }}
            >
              {items.map((item, index) => (
                <SwiperSlide key={item.id} className="!h-auto">
                  <SpecialSalePortraitCard
                    item={item}
                    isInView={isInView}
                    index={index}
                    badgeOptions={badgeOptions}
                  />
                </SwiperSlide>
              ))}
              <SwiperSlide className="!h-auto">
                <Link
                  href={seeAllHref}
                  className="flex h-full flex-col items-center justify-center rounded-lg border border-dashed border-gray-200 bg-white px-2 py-4 text-center transition-colors hover:border-[#009688]/40 hover:bg-[#009688]/5"
                >
                  <div className="mb-2 flex size-10 items-center justify-center rounded-full bg-[#009688] shadow-md">
                    <ChevronLeft size={18} className="text-white" />
                  </div>
                  <span className="text-[12px] font-bold text-gray-800">
                    مشاهده همه
                  </span>
                  <span className="mt-0.5 text-[10px] text-gray-500">
                    فرصت‌های ویژه
                  </span>
                </Link>
              </SwiperSlide>
            </Swiper>
          )}
        </div>
      </div>
    </div>
  );
};

const specialMetaBarClass = (processStatus?: string | null) => {
  const status = normalizeProcessStatus(processStatus);
  if (status === "HARVESTED" || status === "READY_TO_HARVEST") {
    return {
      bar: "bg-blue-100 border-blue-700/10",
      status: "text-blue-700",
    };
  }
  if (status === "PRE_SALE") {
    return {
      bar: "bg-orange-100 border-orange-700/10",
      status: "text-orange-700",
    };
  }
  if (status === "HARVESTING" || status === "BEFORE_HARVEST") {
    return {
      bar: "bg-green-100 border-green-700/10",
      status: "text-[#009688]",
    };
  }
  return {
    bar: "bg-gray-100 border-gray-200",
    status: "text-gray-600",
  };
};

const SpecialSalePortraitCard = ({
  item,
  isInView,
  index,
  badgeOptions,
}: {
  item: SpecialSalesStripItem;
  isInView: boolean;
  index: number;
  badgeOptions: PromotionStyleBadgeOption[];
}) => {
  const hasDiscount =
    item.discountPercent != null && item.discountedPriceLabel != null;
  const styleBadge = item.imageBadgeLabel
    ? null
    : getPromotionStyleBadgeOption(item.promotionStyleBadge, badgeOptions);
  const BadgeIcon = styleBadge?.icon;
  const priceText = hasDiscount ? item.discountedPriceLabel : item.priceLabel;
  const metaTone = specialMetaBarClass(item.processStatus);

  return (
    <Link
      href={item.href}
      className={cn(
        "group flex h-full flex-col overflow-hidden rounded-lg border border-gray-100 bg-white shadow-sm transition-opacity duration-300 ease-out",
        isInView ? "opacity-100" : "opacity-0",
      )}
      style={{ transitionDelay: isInView ? `${index * 50}ms` : "0ms" }}
    >
      <div
        className="relative shrink-0 overflow-hidden rounded-t bg-gray-50"
        style={{ height: CARD_IMAGE_HEIGHT }}
      >
        <ListingImage
          kind={item.href.includes("/ads/") ? "ad" : "product"}
          src={item.coverImageUrl}
          alt={item.title}
          fill
          aboveFold={index === 0}
          className="object-cover"
          sizes="45vw"
        />

        {item.imageBadgeLabel ? (
          <span
            className={cn(
              "absolute right-2 top-2 z-10 rounded px-1.5 py-0.5 text-[8px] font-bold leading-none",
              item.imageBadgeClassName ?? "bg-green-100 text-green-800",
            )}
          >
            {item.imageBadgeLabel}
          </span>
        ) : styleBadge && BadgeIcon ? (
          <span
            className={cn(
              "absolute right-2 top-2 z-10 inline-flex max-w-[calc(100%-1rem)] items-center gap-1 rounded-full px-2 py-0.5 text-[8px] font-bold leading-none",
              styleBadge.className,
            )}
          >
            <BadgeIcon
              size={10}
              className={cn(
                "shrink-0",
                styleBadge.value === "FEATURED" && "fill-current",
              )}
              strokeWidth={2.25}
            />
            <span className="truncate">{styleBadge.label}</span>
          </span>
        ) : null}
      </div>

      <div className="flex flex-1 flex-col px-1 pb-1 pt-1">
        <h3 className="mb-2 line-clamp-1 w-full text-right text-[10px] font-bold text-gray-800">
          {item.title}
        </h3>

        {priceText ? (
          <div className="mb-2 flex flex-wrap items-center gap-1 text-sm font-bold text-red-600">
            {hasDiscount && item.discountPercent != null ? (
              <span className="rounded bg-red-500 px-1 py-0.5 text-[8px] font-bold text-white tabular-nums">
                {item.discountPercent.toLocaleString("fa-IR")}٪
              </span>
            ) : null}
            <span className="tabular-nums">
              {priceText}{" "}
              <span className="text-[10px] font-normal">تومان</span>
            </span>
            {hasDiscount && item.priceLabel ? (
              <span className="text-[9px] font-normal text-gray-400 line-through tabular-nums">
                {item.priceLabel}
              </span>
            ) : null}
          </div>
        ) : (
          <div className="mb-2 text-sm font-bold text-[#009688]">توافقی</div>
        )}

        {(item.weightLabel || item.processStatusLabel) && (
          <div
            className={cn(
              "mt-auto flex items-center justify-between gap-1 overflow-hidden",
              item.metaBarClass
                ? item.metaBarClass
                : item.plainMetaBar
                  ? "border-0 bg-transparent px-1 py-1"
                  : cn("rounded border px-2 py-1", metaTone.bar),
            )}
          >
            {item.weightLabel ? (
              item.metaBarWithMapPin ? (
                <span
                  className={cn(
                    "flex min-w-0 items-center gap-1 text-[9px]",
                    item.weightLabelClass ?? "text-gray-500",
                  )}
                >
                  <MapPin size={12} className="shrink-0" />
                  <span className="truncate">{item.weightLabel}</span>
                </span>
              ) : (
                <span
                  className={cn(
                    "text-[10px] font-medium",
                    item.weightLabelClass ?? "text-gray-500",
                  )}
                >
                  {item.weightLabel}
                </span>
              )
            ) : (
              <span />
            )}
            {item.processStatusLabel ? (
              <span
                className={cn(
                  "shrink-0 text-[9px] font-bold",
                  item.processStatusLabelClass ?? metaTone.status,
                )}
              >
                {item.processStatusLabel}
              </span>
            ) : null}
          </div>
        )}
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
          className="shrink-0 overflow-hidden rounded-lg border border-gray-100 bg-white shadow-sm"
          style={{ width: skeletonWidth }}
        >
          <Shimmer
            className="w-full rounded-none"
            style={{ height: CARD_IMAGE_HEIGHT }}
          />
          <div className="space-y-2 p-1.5">
            <Shimmer className="h-3 w-full" />
            <Shimmer className="h-4 w-1/2" />
            <Shimmer className="h-6 w-full rounded" />
          </div>
        </div>
      ))}
    </div>
  );
};

export const SpecialSalesStripShimmer = () => (
  <div
    className="min-w-0 w-full overflow-hidden border-y border-gray-100 pb-1.5 pt-0"
    // style={SPECIAL_SALE_MESH_BG}
    aria-hidden
  >
    <div className="flex flex-col gap-1.5 px-3 pb-2 pt-0">
      <header
        dir="rtl"
        className="grid grid-cols-[1fr_auto] items-center gap-2 pt-1.5"
      >
        <div className="space-y-1 text-right">
          <Shimmer className="h-3.5 w-44" />
          <Shimmer className="h-2.5 w-28" />
        </div>
        <Shimmer className="h-7 w-20 rounded-full" />
      </header>
      <SpecialSalesStripShimmerCards />
    </div>
  </div>
);

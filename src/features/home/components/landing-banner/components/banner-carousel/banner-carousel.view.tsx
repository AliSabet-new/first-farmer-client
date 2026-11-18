"use client";

import { useRef, useState } from "react";
import { Image } from "@/components/app-image";
import { Autoplay } from "swiper/modules";
import { Swiper, SwiperSlide } from "swiper/react";
import type { Swiper as SwiperType } from "swiper";

import { Link } from "@/components/link";
import { cn } from "@/lib/utils";

import type { BannerCarouselProps } from "@/features/home/components/landing-banner/components/banner-carousel/types";
import type { LandingBannerItem } from "@/features/home/components/landing-banner/api/landing-banner.types";
import { LANDING_BANNER_UPLOAD } from "@/features/home/components/landing-banner/landing-banner.constants";

import "swiper/css";

const BANNER_IMAGE_SIZES = "(max-width: 28rem) 100vw, 28rem";
/** Leaner encode for slow mobile networks; visual difference is negligible at this size. */
const BANNER_IMAGE_QUALITY = 70;

type BannerCarouselViewProps = BannerCarouselProps & {
  onHeroReady?: () => void;
  /** Fired when Swiper has mounted (JS ready). */
  onCarouselReady?: () => void;
  /** When true, slide 0 was already painted by the static LCP fallback. */
  skipFirstSlideReady?: boolean;
};

const BannerSlideMedia = ({
  item,
  index,
  onReady,
  reportReady,
}: {
  item: LandingBannerItem;
  index: number;
  onReady?: () => void;
  reportReady: boolean;
}) => {
  const [loaded, setLoaded] = useState(false);
  const reported = useRef(false);

  const markReady = () => {
    setLoaded(true);
    if (reportReady && !reported.current) {
      reported.current = true;
      onReady?.();
    }
  };

  return (
    <Image
      src={item.imageUrl}
      alt={item.alt}
      fill
      sizes={BANNER_IMAGE_SIZES}
      quality={BANNER_IMAGE_QUALITY}
      aboveFold={index === 0}
      priority={index === 0}
      unoptimized={item.imageUrl.split("?")[0].toLowerCase().endsWith(".gif")}
      className={cn(
        "object-cover object-center transition-opacity duration-500 ease-out",
        loaded ? "opacity-100" : "opacity-0",
      )}
      onLoad={markReady}
    />
  );
};

export const BannerCarousel = ({
  items,
  onHeroReady,
  onCarouselReady,
  skipFirstSlideReady = false,
}: BannerCarouselViewProps) => {
  const total = items.length;
  const enableLoop = total > 1;
  const [activeIndex, setActiveIndex] = useState(0);
  const [swiper, setSwiper] = useState<SwiperType | null>(null);

  if (total === 0) return null;

  return (
    <div className="relative size-full overflow-hidden">
      <Swiper
        key={`banner-${total}-${enableLoop ? "loop" : "single"}`}
        modules={[Autoplay]}
        grabCursor
        slidesPerView={1}
        spaceBetween={0}
        autoplay={
          enableLoop
            ? {
                delay: 4200,
                disableOnInteraction: false,
                pauseOnMouseEnter: true,
              }
            : false
        }
        loop={enableLoop}
        speed={480}
        onSwiper={(instance) => {
          setSwiper(instance);
          onCarouselReady?.();
        }}
        onSlideChange={(instance) => setActiveIndex(instance.realIndex)}
        className="size-full!"
      >
        {items.map((item, index) => {
          const nearActive =
            index === activeIndex ||
            index === (activeIndex + 1) % total ||
            index === (activeIndex - 1 + total) % total;
          const shouldLoad = index === 0 || nearActive;

          const media = shouldLoad ? (
            <BannerSlideMedia
              item={item}
              index={index}
              onReady={onHeroReady}
              reportReady={index === 0 && !skipFirstSlideReady}
            />
          ) : null;

          return (
            <SwiperSlide key={item.id} className="h-full!">
              <div
                className="relative size-full overflow-hidden"
                style={{ aspectRatio: LANDING_BANNER_UPLOAD.aspectRatio }}
              >
                {item.href ? (
                  <Link href={item.href} className="absolute inset-0 block">
                    {media}
                  </Link>
                ) : (
                  media
                )}
              </div>
            </SwiperSlide>
          );
        })}
      </Swiper>

      {enableLoop ? (
        <div
          className="pointer-events-none absolute inset-x-0 bottom-3 z-20 flex items-center justify-center gap-1.5"
          aria-hidden
        >
          {items.map((item, index) => (
            <button
              key={item.id}
              type="button"
              aria-label={`بنر ${index + 1}`}
              onClick={() => swiper?.slideToLoop(index)}
              className={cn(
                "pointer-events-auto h-1.5 rounded-full shadow-[0_1px_4px_rgba(0,0,0,0.45)] transition-all duration-300",
                index === activeIndex
                  ? "w-4 bg-white"
                  : "w-1.5 bg-white/55 hover:bg-white/80",
              )}
            />
          ))}
        </div>
      ) : null}
    </div>
  );
};

"use client";

import { useState } from "react";
import { Image } from "@/components/app-image";
import { Autoplay } from "swiper/modules";
import { Swiper, SwiperSlide } from "swiper/react";
import type { Swiper as SwiperType } from "swiper";

import { Link } from "@/components/link";
import { cn } from "@/lib/utils";

import type { BannerCarouselProps } from "@/features/home/components/landing-banner/components/banner-carousel/types";
import { LANDING_BANNER_UPLOAD } from "@/features/home/components/landing-banner/landing-banner.constants";

import "swiper/css";

const BANNER_IMAGE_SIZES = "(max-width: 28rem) 100vw, 28rem";

export const BannerCarousel = ({ items }: BannerCarouselProps) => {
  const total = items.length;
  const enableLoop = total > 1;
  const [activeIndex, setActiveIndex] = useState(0);
  const [swiper, setSwiper] = useState<SwiperType | null>(null);

  if (total === 0) return null;

  return (
    <div className="relative w-full overflow-hidden">
      <Swiper
        key={`banner-${total}-${enableLoop ? "loop" : "single"}`}
        modules={[Autoplay]}
        grabCursor
        slidesPerView={1}
        spaceBetween={0}
        autoplay={
          enableLoop
            ? { delay: 4200, disableOnInteraction: false, pauseOnMouseEnter: true }
            : false
        }
        loop={enableLoop}
        speed={420}
        onSwiper={setSwiper}
        onSlideChange={(instance) => setActiveIndex(instance.realIndex)}
        className="w-full!"
      >
        {items.map((item, index) => {
          const media = (
            <Image
              src={item.imageUrl}
              alt={item.alt}
              fill
              sizes={BANNER_IMAGE_SIZES}
              aboveFold={index === 0}
              priority={index < 2}
              unoptimized={item.imageUrl.split("?")[0].toLowerCase().endsWith(".gif")}
              className="object-cover object-center"
            />
          );

          return (
            <SwiperSlide key={item.id} className="h-auto!">
              <div
                className="relative w-full overflow-hidden bg-muted"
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

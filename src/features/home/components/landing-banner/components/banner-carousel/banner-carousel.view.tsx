"use client";

import { useMemo } from "react";
import Image from "next/image";
import { Autoplay } from "swiper/modules";
import { Swiper, SwiperSlide } from "swiper/react";

import { Link } from "@/components/link";

import type { BannerCarouselProps } from "@/features/home/components/landing-banner/components/banner-carousel/types";
import { LANDING_BANNER_UPLOAD } from "@/features/home/components/landing-banner/landing-banner.constants";
import type { LandingBannerItem } from "@/features/home/components/landing-banner/api/landing-banner.types";

import "swiper/css";

const BANNER_IMAGE_SIZES = "(max-width: 28rem) 92vw, 26rem";
const SLIDES_PER_VIEW = 1.35;
/**
 * With centeredSlides + fractional slidesPerView, Swiper needs a generous
 * slide count or it disables loop and warns. Pad by repeating items.
 */
const MIN_LOOP_SLIDES = 12;

type SlideEntry = LandingBannerItem & {
  slideKey: string;
};

const buildSlides = (items: LandingBannerItem[]): SlideEntry[] => {
  if (items.length === 0) return [];

  if (items.length === 1) {
    return [{ ...items[0]!, slideKey: items[0]!.id }];
  }

  const slides: SlideEntry[] = [];
  let n = 0;
  const target = Math.max(MIN_LOOP_SLIDES, items.length * 2);

  while (slides.length < target) {
    const item = items[n % items.length]!;
    slides.push({
      ...item,
      slideKey: `${item.id}__${n}`,
    });
    n += 1;
  }

  return slides;
};

export const BannerCarousel = ({ items }: BannerCarouselProps) => {
  const total = items.length;
  const slides = useMemo(() => buildSlides(items), [items]);
  const enableLoop = total > 1;

  if (total === 0) return null;

  return (
    <div className="w-full">
      <Swiper
        key={`banner-${total}-${enableLoop ? "loop" : "single"}`}
        modules={[Autoplay]}
        grabCursor
        centeredSlides
        slidesPerView={SLIDES_PER_VIEW}
        spaceBetween={2}
        autoplay={
          enableLoop
            ? { delay: 5200, disableOnInteraction: false, pauseOnMouseEnter: true }
            : false
        }
        loop={enableLoop}
        speed={480}
        watchSlidesProgress
        className="landing-banner-peek-swiper"
      >
        {slides.map((item, index) => {
          const media = (
            <Image
              src={item.imageUrl}
              alt={item.alt}
              fill
              sizes={BANNER_IMAGE_SIZES}
              priority={index < 3}
              className="object-cover object-center"
            />
          );

          return (
            <SwiperSlide key={item.slideKey} className="h-auto!">
              <div
                className="landing-banner-peek-card relative w-full overflow-hidden rounded-[1.25rem] bg-muted"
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
    </div>
  );
};

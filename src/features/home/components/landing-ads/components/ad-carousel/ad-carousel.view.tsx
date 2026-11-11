"use client";

import { FreeMode } from "swiper/modules";
import { Swiper, SwiperSlide } from "swiper/react";

import { AdCard } from "@/features/home/components/landing-ads/components/ad-card";

import type { AdCarouselProps } from "@/features/home/components/landing-ads/components/ad-carousel/types";

import "swiper/css";
import "swiper/css/free-mode";

export const AdCarousel = ({ items }: AdCarouselProps) => {
  return (
    <Swiper
      modules={[FreeMode]}
      dir="rtl"
      freeMode={{ enabled: true, momentumRatio: 0.65 }}
      spaceBetween={12}
      slidesPerView={1.22}
      className="overflow-visible!"
    >
      {items.map((item, index) => (
        <SwiperSlide key={item.id} className="h-auto!">
          <div className="h-full pb-1">
            <AdCard item={item} priority={index === 0} />
          </div>
        </SwiperSlide>
      ))}
    </Swiper>
  );
};

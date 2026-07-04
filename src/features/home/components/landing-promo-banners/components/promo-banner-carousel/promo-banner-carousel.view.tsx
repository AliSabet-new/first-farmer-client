"use client";

import { Autoplay, Pagination } from "swiper/modules";
import { Swiper, SwiperSlide } from "swiper/react";

import { PromoBannerSlide } from "@/features/home/components/landing-promo-banners/components/promo-banner-carousel/promo-banner-slide.view";
import type { PromoBannerCarouselProps } from "@/features/home/components/landing-promo-banners/components/promo-banner-carousel/types";

import "swiper/css";
import "swiper/css/pagination";

export const PromoBannerCarousel = ({ items }: PromoBannerCarouselProps) => {
  return (
    <div className="h-[220px] min-h-[220px] w-full">
      <Swiper
        modules={[Autoplay, Pagination]}
        pagination={{ clickable: true }}
        autoplay={{ delay: 5000, disableOnInteraction: false }}
        loop={items.length > 1}
        spaceBetween={5}
        className="snapp-pagination h-full w-full"
      >
        {items.map((item) => (
          <SwiperSlide key={item.id}>
            <PromoBannerSlide item={item} />
          </SwiperSlide>
        ))}
      </Swiper>
    </div>
  );
};

"use client";

import { Swiper, SwiperSlide } from "swiper/react";

import { AdCard } from "@/features/home/components/landing-ads/components/ad-card";

import type { AdCarouselProps } from "@/features/home/components/landing-ads/components/ad-carousel/types";

import "swiper/css";

export const AdCarousel = ({ items }: AdCarouselProps) => {
  return (
    <Swiper
      loop={false}
      spaceBetween={1}
      centeredSlides={false}
      slidesPerView={2.3}
    >
      {items.map((item) => (
        <SwiperSlide key={item.id}>
          <AdCard item={item} />
        </SwiperSlide>
      ))}
    </Swiper>
  );
};

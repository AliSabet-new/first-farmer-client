"use client";

import { FreeMode } from "swiper/modules";
import { Swiper, SwiperSlide } from "swiper/react";

import { OwnerProductCard } from "@/features/home/components/landing-owner-products/components/owner-product-card";

import type { OwnerProductCarouselProps } from "@/features/home/components/landing-owner-products/components/owner-product-carousel/types";

import "swiper/css";
import "swiper/css/free-mode";

export const OwnerProductCarousel = ({ items }: OwnerProductCarouselProps) => {
  return (
    <Swiper
      modules={[FreeMode]}
      dir="rtl"
      freeMode={{ enabled: true, momentumRatio: 0.65 }}
      spaceBetween={10}
      slidesPerView={1.2}
      className="overflow-visible!"
    >
      {items.map((item, index) => (
        <SwiperSlide key={item.id} className="h-auto!">
          <div className="h-full pb-1">
            <OwnerProductCard item={item} priority={index === 0} />
          </div>
        </SwiperSlide>
      ))}
    </Swiper>
  );
};

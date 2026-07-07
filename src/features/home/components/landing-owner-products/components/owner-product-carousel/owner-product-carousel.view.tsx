"use client";

import { Swiper, SwiperSlide } from "swiper/react";

import { OwnerProductCard } from "@/features/home/components/landing-owner-products/components/owner-product-card";

import type { OwnerProductCarouselProps } from "@/features/home/components/landing-owner-products/components/owner-product-carousel/types";

import "swiper/css";

export const OwnerProductCarousel = ({ items }: OwnerProductCarouselProps) => {
  return (
    <Swiper
      loop={false}
      spaceBetween={1}
      centeredSlides={false}
      slidesPerView={2.3}
    >
      {items.map((item, index) => (
        <SwiperSlide key={item.id}>
          <OwnerProductCard item={item} priority={index < 3} />
        </SwiperSlide>
      ))}
    </Swiper>
  );
};

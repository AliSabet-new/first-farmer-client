"use client";

import { useState } from "react";
import type { Swiper as SwiperType } from "swiper";
import { Swiper, SwiperSlide } from "swiper/react";

import { MarketPriceCard } from "@/features/home/components/landing-market-prices/components/market-price-card";

import type { MarketPriceCarouselProps } from "@/features/home/components/landing-market-prices/components/market-price-carousel/types";

import "swiper/css";

export const MarketPriceCarousel = ({ items }: MarketPriceCarouselProps) => {
  const [activeIndex, setActiveIndex] = useState(0);

  return (
    <Swiper
      loop={false}
      spaceBetween={10}
      centeredSlides={false}
      slidesPerView={1.25}
      onSlideChange={(swiper: SwiperType) => setActiveIndex(swiper.activeIndex)}
      onSwiper={(swiper: SwiperType) => setActiveIndex(swiper.activeIndex)}
    >
      {items.map((item, index) => (
        <SwiperSlide key={item.id}>
          <MarketPriceCard item={item} isActive={activeIndex === index} />
        </SwiperSlide>
      ))}
    </Swiper>
  );
};

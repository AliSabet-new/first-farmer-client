"use client";

import { useState } from "react";
import type { Swiper as SwiperType } from "swiper";
import { FreeMode } from "swiper/modules";
import { Swiper, SwiperSlide } from "swiper/react";

import { MarketPriceCard } from "@/features/home/components/landing-market-prices/components/market-price-card";

import type { MarketPriceCarouselProps } from "@/features/home/components/landing-market-prices/components/market-price-carousel/types";

import "swiper/css";
import "swiper/css/free-mode";

export const MarketPriceCarousel = ({ items }: MarketPriceCarouselProps) => {
  const [activeIndex, setActiveIndex] = useState(0);

  return (
    <Swiper
      modules={[FreeMode]}
      dir="rtl"
      freeMode={{ enabled: true, momentumRatio: 0.65 }}
      spaceBetween={10}
      slidesPerView={1.55}
      className="overflow-visible!"
      onSlideChange={(swiper: SwiperType) => setActiveIndex(swiper.activeIndex)}
      onSwiper={(swiper: SwiperType) => setActiveIndex(swiper.activeIndex)}
    >
      {items.map((item, index) => (
        <SwiperSlide key={item.id} className="h-auto!">
          <MarketPriceCard item={item} isActive={activeIndex === index} />
        </SwiperSlide>
      ))}
    </Swiper>
  );
};

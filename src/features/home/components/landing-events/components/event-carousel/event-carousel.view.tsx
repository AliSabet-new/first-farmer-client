"use client";

import { FreeMode } from "swiper/modules";
import { Swiper, SwiperSlide } from "swiper/react";

import { EventCard } from "@/features/home/components/landing-events/components/event-card";

import type { EventCarouselProps } from "@/features/home/components/landing-events/components/event-carousel/types";

import "swiper/css";
import "swiper/css/free-mode";

export const EventCarousel = ({ items }: EventCarouselProps) => {
  return (
    <Swiper
      modules={[FreeMode]}
      dir="rtl"
      freeMode={{ enabled: true, momentumRatio: 0.65 }}
      spaceBetween={12}
      slidesPerView={1.22}
      className="overflow-visible!"
    >
      {items.map((item) => (
        <SwiperSlide key={item.id} className="h-auto!">
          <div className="h-full pb-1">
            <EventCard item={item} />
          </div>
        </SwiperSlide>
      ))}
    </Swiper>
  );
};

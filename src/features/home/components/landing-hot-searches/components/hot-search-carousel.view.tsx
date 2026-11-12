"use client";

import { ListingImage } from "@/components/app-image";
import Link from "next/link";
import { ChevronLeft, MapPin } from "lucide-react";
import { Autoplay, FreeMode } from "swiper/modules";
import { Swiper, SwiperSlide } from "swiper/react";

import type { LandingHotSearchItem } from "@/features/home/components/landing-hot-searches/api/landing-hot-searches.types";

import "swiper/css";
import "swiper/css/free-mode";

type HotSearchCarouselProps = {
  items: LandingHotSearchItem[];
};

const HOT_IMAGE_SIZES = "(max-width: 28rem) 38vw, 9rem";
const HOT_IMAGE_QUALITY = 55;

export const HotSearchCarousel = ({ items }: HotSearchCarouselProps) => {
  return (
    <Swiper
      modules={[FreeMode, Autoplay]}
      dir="rtl"
      grabCursor
      freeMode={{ enabled: true, momentumRatio: 0.55 }}
      spaceBetween={10}
      slidesPerView={2.35}
      speed={480}
      rewind
      autoplay={
        items.length > 2
          ? { delay: 3200, disableOnInteraction: false, pauseOnMouseEnter: true }
          : false
      }
      className="overflow-visible!"
    >
      {items.map((item) => (
        <SwiperSlide key={`${item.href}-${item.id}`} className="h-auto!">
          <Link
            href={item.href}
            className="group flex h-full flex-col overflow-hidden rounded-2xl border border-gray-200 bg-white transition active:scale-[0.99]"
          >
            <div className="relative aspect-square overflow-hidden bg-muted">
              <ListingImage
                kind={item.entityType === "CLASSIFIED" ? "ad" : "product"}
                src={item.coverImageUrl}
                alt={item.title}
                fill
                sizes={HOT_IMAGE_SIZES}
                quality={HOT_IMAGE_QUALITY}
                className="object-cover transition duration-500 group-hover:scale-[1.04]"
              />
            </div>
            <div className="flex flex-1 flex-col gap-1.5 px-2 py-2 text-right">
              <h3 className="line-clamp-2 text-[12px] font-bold leading-snug text-slate-900">
                {item.title}
              </h3>
              {item.cityName ? (
                <p className="inline-flex max-w-full items-center gap-0.5 text-[10px] text-gray-500">
                  <MapPin size={10} className="shrink-0 text-primary/70" />
                  <span className="truncate">{item.cityName}</span>
                </p>
              ) : null}
              <span className="mt-auto inline-flex items-center gap-0.5 self-end text-[11px] font-bold text-primary">
                مشاهده
                <ChevronLeft size={13} strokeWidth={2.5} />
              </span>
            </div>
          </Link>
        </SwiperSlide>
      ))}
    </Swiper>
  );
};

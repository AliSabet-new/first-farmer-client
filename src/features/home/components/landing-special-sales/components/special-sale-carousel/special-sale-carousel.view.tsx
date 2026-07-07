"use client";

import Image from "next/image";
import Link from "next/link";
import { MapPin } from "lucide-react";
import { Autoplay, FreeMode } from "swiper/modules";
import { Swiper, SwiperSlide } from "swiper/react";

import type { LandingSpecialSaleItem } from "@/features/home/components/landing-special-sales/api/landing-special-sales.types";

import "swiper/css";
import "swiper/css/free-mode";

type SpecialSaleCarouselProps = {
  items: LandingSpecialSaleItem[];
};

export const SpecialSaleCarousel = ({ items }: SpecialSaleCarouselProps) => {
  return (
    <Swiper
      modules={[Autoplay, FreeMode]}
      freeMode
      autoplay={{ delay: 4500, disableOnInteraction: false }}
      spaceBetween={8}
      slidesPerView="auto"
      className="!px-1"
    >
      {items.map((item) => (
        <SwiperSlide key={`${item.href}-${item.id}`} style={{ width: "240px" }}>
          <Link
            href={item.href}
            className="flex h-[104px] overflow-hidden rounded-xl border border-rose-100 bg-white shadow-sm transition hover:shadow-md"
          >
            <div className="relative h-full w-[88px] flex-shrink-0">
              <Image
                src={item.coverImageUrl}
                alt={item.title}
                fill
                unoptimized
                className="object-cover"
              />
              {item.discountPercent != null && (
                <span className="absolute left-1 top-1 rounded bg-rose-500 px-1.5 py-0.5 text-[10px] font-bold text-white">
                  {item.discountPercent}%
                </span>
              )}
            </div>

            <div className="flex min-w-0 flex-1 flex-col justify-between p-2 text-right">
              <h3 className="line-clamp-2 text-xs font-bold text-gray-900">
                {item.title}
              </h3>
              <div className="space-y-1">
                {item.cityName && (
                  <div className="flex items-center justify-end gap-1 text-[10px] text-gray-500">
                    <span className="truncate">{item.cityName}</span>
                    <MapPin size={10} />
                  </div>
                )}
                {item.discountedPriceLabel ? (
                  <div className="text-xs font-bold text-emerald-700">
                    {item.discountedPriceLabel} تومان
                  </div>
                ) : item.priceLabel ? (
                  <div className="text-xs font-bold text-gray-700">
                    {item.priceLabel} تومان
                  </div>
                ) : null}
              </div>
            </div>
          </Link>
        </SwiperSlide>
      ))}
    </Swiper>
  );
};

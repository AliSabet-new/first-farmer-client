"use client";

import Image from "next/image";
import { Autoplay, Pagination } from "swiper/modules";
import { Swiper, SwiperSlide } from "swiper/react";

import { Link } from "@/components/link";

import type { BannerCarouselProps } from "@/features/home/components/landing-banner/components/banner-carousel/types";

import "swiper/css";
import "swiper/css/pagination";

const BANNER_IMAGE_SIZES = "(max-width: 28rem) 100vw, 28rem";

export const BannerCarousel = ({ items }: BannerCarouselProps) => {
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
            <div className="relative h-full w-full overflow-hidden">
              {item.href ? (
                <Link href={item.href} className="block h-full w-full">
                  <Image
                    src={item.imageUrl}
                    alt={item.alt}
                    fill
                    sizes={BANNER_IMAGE_SIZES}
                    priority
                    className="object-cover px-0.5"
                  />
                </Link>
              ) : (
                <Image
                  src={item.imageUrl}
                  alt={item.alt}
                  fill
                  sizes={BANNER_IMAGE_SIZES}
                  priority
                  className="object-cover px-0.5"
                />
              )}
            </div>
          </SwiperSlide>
        ))}
      </Swiper>
    </div>
  );
};

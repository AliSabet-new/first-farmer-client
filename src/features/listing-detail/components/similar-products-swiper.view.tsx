"use client";

import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Swiper, SwiperSlide } from "swiper/react";

import { ProductGridCard } from "@/features/products/components/product-grid-card";
import type { ProductFeedItem } from "@/features/products/api/product-feed.types";

import "swiper/css";

type SimilarProductsSwiperProps = {
  items: ProductFeedItem[];
  isLoading?: boolean;
};

const SWIPER_CLASS =
  "similar-items-swiper w-full max-w-full [&_.swiper-wrapper]:!h-auto [&_.swiper-wrapper]:!items-stretch [&_.swiper-slide]:!flex [&_.swiper-slide]:!h-auto";

export const SimilarProductsSwiper = ({
  items,
  isLoading = false,
}: SimilarProductsSwiperProps) => {
  if (isLoading) {
    return (
      <section className="mt-6 w-full max-w-full overflow-x-hidden px-1 pb-2">
        <h3 className="mb-4 text-lg font-bold text-gray-900">محصولات مشابه</h3>
        <div className="flex gap-3 overflow-x-hidden">
          {Array.from({ length: 2 }).map((_, index) => (
            <div key={index} className="h-52 w-[44%] shrink-0 animate-pulse rounded-md bg-gray-100" />
          ))}
        </div>
      </section>
    );
  }

  if (items.length === 0) return null;

  return (
    <section className="mt-6 w-full max-w-full overflow-x-hidden px-1 pb-2">
      <h3 className="mb-4 text-lg font-bold text-gray-900">محصولات مشابه</h3>
      <Swiper spaceBetween={8} slidesPerView={2.15} dir="rtl" className={SWIPER_CLASS}>
        {items.map((item) => (
          <SwiperSlide key={item.id}>
            <div className="h-full w-full [&>a]:h-full">
              <ProductGridCard item={item} />
            </div>
          </SwiperSlide>
        ))}
        <SwiperSlide>
          <Link
            href="/products"
            className="flex h-full w-full flex-col items-center justify-center gap-2 rounded-md border border-newreezGreen p-3 no-underline"
          >
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-emerald-50">
              <ArrowLeft size={18} className="text-newreezGreen" />
            </div>
            <p className="text-sm font-medium text-gray-700">همه محصولات</p>
          </Link>
        </SwiperSlide>
      </Swiper>
    </section>
  );
};

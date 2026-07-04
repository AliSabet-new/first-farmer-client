"use client";

import { Swiper, SwiperSlide } from "swiper/react";

import type { ProductReview } from "@/features/products/api/product-reviews.types";
import { ProductReviewCard } from "@/features/products/components/product-detail/reviews/product-review-card.view";

import "swiper/css";

const MAX_PREVIEW = 6;

type ProductReviewCarouselProps = {
  reviews: ProductReview[];
  onViewAll: () => void;
};

export const ProductReviewCarousel = ({
  reviews,
  onViewAll,
}: ProductReviewCarouselProps) => {
  const preview = reviews.slice(0, MAX_PREVIEW);
  const showViewAll = reviews.length > MAX_PREVIEW;

  return (
    <div className="relative">
      <Swiper
        spaceBetween={3}
        slidesPerView={1.1}
        centeredSlides={false}
        className="comments-swiper pb-4"
        breakpoints={{
          640: { slidesPerView: 1, spaceBetween: 0 },
          768: { slidesPerView: 1, spaceBetween: 0 },
        }}
      >
        {preview.map((review) => (
          <SwiperSlide key={review.id}>
            <ProductReviewCard review={review} preview />
          </SwiperSlide>
        ))}
        {showViewAll ? (
          <SwiperSlide className="!w-auto !self-center">
            <button
              type="button"
              onClick={onViewAll}
              className="flex items-center justify-center whitespace-nowrap pe-1 ps-0 text-sm font-semibold text-newreezGreen hover:text-emerald-700"
            >
              مشاهده همه
            </button>
          </SwiperSlide>
        ) : null}
      </Swiper>
    </div>
  );
};

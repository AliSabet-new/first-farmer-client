"use client";

import { ChevronLeft } from "lucide-react";
import { FreeMode, Pagination } from "swiper/modules";
import { Swiper, SwiperSlide } from "swiper/react";

import type { ProductReview } from "@/features/products/api/product-reviews.types";
import { ProductReviewCard } from "@/features/products/components/product-detail/reviews/product-review-card.view";

import "swiper/css";
import "swiper/css/pagination";
import "swiper/css/free-mode";

const MAX_PREVIEW = 6;

const SWIPER_CLASS = [
  "reviews-swiper w-full !overflow-visible",
  "[&_.swiper-wrapper]:!items-stretch",
  "[&_.swiper-slide]:!h-auto",
  "[&_.swiper-pagination]:!relative",
  "[&_.swiper-pagination]:!mt-3",
  "[&_.swiper-pagination]:!bottom-0",
  "[&_.swiper-pagination-bullet]:!bg-muted-foreground/35",
  "[&_.swiper-pagination-bullet]:!opacity-100",
  "[&_.swiper-pagination-bullet-active]:!bg-primary",
  "[&_.swiper-pagination-bullet-active]:!w-4",
  "[&_.swiper-pagination-bullet-active]:!rounded-full",
].join(" ");

type ProductReviewCarouselProps = {
  reviews: ProductReview[];
  onViewAll: () => void;
};

export const ProductReviewCarousel = ({
  reviews,
  onViewAll,
}: ProductReviewCarouselProps) => {
  const preview = reviews.slice(0, MAX_PREVIEW);
  const showViewAll = reviews.length > 0;
  const showPagination = preview.length > 1;

  return (
    <div className="-mx-1 overflow-hidden px-1">
      <Swiper
        modules={[FreeMode, Pagination]}
        dir="rtl"
        spaceBetween={12}
        slidesPerView={1.12}
        freeMode={{ enabled: true, momentumRatio: 0.65 }}
        pagination={
          showPagination
            ? { clickable: true, dynamicBullets: preview.length > 4 }
            : false
        }
        className={SWIPER_CLASS}
        breakpoints={{
          480: { slidesPerView: 1.25, spaceBetween: 14 },
        }}
      >
        {preview.map((review) => (
          <SwiperSlide key={review.id}>
            <ProductReviewCard review={review} preview className="h-full" />
          </SwiperSlide>
        ))}

        {showViewAll ? (
          <SwiperSlide>
            <button
              type="button"
              onClick={onViewAll}
              className="flex h-full min-h-[168px] w-full flex-col items-center justify-center gap-3 rounded-2xl border border-dashed border-primary/40 bg-primary/4 px-4 text-center transition-colors hover:border-primary hover:bg-primary/7"
            >
              <span className="flex size-11 items-center justify-center rounded-full bg-primary/10 text-primary">
                <ChevronLeft className="size-5" />
              </span>
              <span className="text-sm font-semibold text-primary">مشاهده همه نظرات</span>
              <span className="text-xs text-muted-foreground">{reviews.length} نظر</span>
            </button>
          </SwiperSlide>
        ) : null}
      </Swiper>
    </div>
  );
};

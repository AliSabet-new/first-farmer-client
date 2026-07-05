"use client";

import { Swiper, SwiperSlide } from "swiper/react";

import { BlogRecommendedCard } from "@/features/blog/components/blog-recommended-card.view";
import type { BlogPostItem } from "@/features/blog/api/blog.types";

import "swiper/css";

type BlogRecommendedRowProps = {
  items: BlogPostItem[];
  spaceBetween?: number;
  className?: string;
};

export const BlogRecommendedRow = ({
  items,
  spaceBetween = 12,
  className,
}: BlogRecommendedRowProps) => {
  if (items.length === 0) return null;

  return (
    <Swiper
      spaceBetween={spaceBetween}
      slidesPerView="auto"
      dir="rtl"
      className={className ?? "px-2"}
    >
      {items.map((post) => (
        <SwiperSlide key={post.id} className="!w-auto">
          <BlogRecommendedCard post={post} />
        </SwiperSlide>
      ))}
    </Swiper>
  );
};

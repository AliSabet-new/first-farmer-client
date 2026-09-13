"use client";

import { useMemo } from "react";
import { Autoplay, Pagination } from "swiper/modules";
import { Swiper, SwiperSlide } from "swiper/react";

import { Shimmer } from "@/components/ui/shimmer";
import { cn } from "@/lib/utils";

import type { BlogPostItem } from "@/features/blog/api/blog.types";
import { BlogMagazineHero } from "@/features/blog/components/blog-magazine-hero.view";

import "swiper/css";
import "swiper/css/pagination";

type BlogNewsSwiperProps = {
  posts: BlogPostItem[];
  tagLabel?: string | null;
  spotlightPostId?: number | null;
  isLoading?: boolean;
};

export const BlogNewsSwiper = ({
  posts,
  tagLabel,
  spotlightPostId = null,
  isLoading = false,
}: BlogNewsSwiperProps) => {
  const slides = useMemo(() => posts.slice(0, 6), [posts]);
  const enableLoop = slides.length > 1;

  if (isLoading && slides.length === 0) {
    return <Shimmer className="h-[240px] w-full rounded-xl" />;
  }

  if (slides.length === 0) return null;

  if (slides.length === 1) {
    const post = slides[0]!;
    return (
      <BlogMagazineHero
        post={post}
        tagLabel={tagLabel}
        aboveFold
        featured={spotlightPostId === post.id}
      />
    );
  }

  return (
    <div className="blog-news-swiper relative overflow-hidden rounded-xl">
      <Swiper
        modules={[Pagination, Autoplay]}
        slidesPerView={1}
        spaceBetween={0}
        loop={enableLoop}
        grabCursor
        autoplay={{
          delay: 5000,
          disableOnInteraction: false,
          pauseOnMouseEnter: true,
        }}
        pagination={{
          clickable: true,
          dynamicBullets: slides.length > 4,
        }}
        className={cn(
          "h-[240px]! w-full!",
          "[&_.swiper-pagination]:bottom-3!",
          "[&_.swiper-pagination-bullet]:bg-white/45!",
          "[&_.swiper-pagination-bullet]:opacity-100!",
          "[&_.swiper-pagination-bullet-active]:bg-white!",
          "[&_.swiper-pagination-bullet-active]:w-3.5!",
          "[&_.swiper-pagination-bullet-active]:rounded-full!",
        )}
      >
        {slides.map((post, index) => (
          <SwiperSlide key={post.id} className="h-auto!">
            <BlogMagazineHero
              post={post}
              tagLabel={tagLabel}
              aboveFold={index === 0}
              featured={spotlightPostId === post.id}
            />
          </SwiperSlide>
        ))}
      </Swiper>
    </div>
  );
};

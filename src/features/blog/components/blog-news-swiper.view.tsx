"use client";

import { useMemo, useState } from "react";
import { Swiper, SwiperSlide } from "swiper/react";
import type { Swiper as SwiperInstance } from "swiper";

import { Shimmer } from "@/components/ui/shimmer";
import { cn } from "@/lib/utils";

import type { BlogPostItem } from "@/features/blog/api/blog.types";
import { BlogMagazineHero } from "@/features/blog/components/blog-magazine-hero.view";

import "swiper/css";

type BlogNewsSwiperProps = {
  posts: BlogPostItem[];
  isLoading?: boolean;
};

export const BlogNewsSwiper = ({
  posts,
  isLoading = false,
}: BlogNewsSwiperProps) => {
  const slides = useMemo(() => posts.slice(0, 6), [posts]);
  const [activeIndex, setActiveIndex] = useState(0);

  if (isLoading && slides.length === 0) {
    return <Shimmer className="mx-4 h-[292px] rounded-[20px]" />;
  }

  if (slides.length === 0) return null;

  if (slides.length === 1) {
    const post = slides[0]!;
    return (
      <div className="px-4">
        <BlogMagazineHero post={post} aboveFold />
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-3">
      <Swiper
        slidesPerView={1.16}
        spaceBetween={12}
        slidesOffsetBefore={16}
        slidesOffsetAfter={16}
        grabCursor
        onSlideChange={(swiper: SwiperInstance) => setActiveIndex(swiper.activeIndex)}
        className="w-full!"
      >
        {slides.map((post, index) => (
          <SwiperSlide key={post.id} className="h-auto!">
            <BlogMagazineHero post={post} aboveFold={index === 0} />
          </SwiperSlide>
        ))}
      </Swiper>

      <div className="flex items-center justify-center gap-1.5" aria-hidden>
        {slides.map((post, index) => (
          <span
            key={post.id}
            className={cn(
              "h-1.5 rounded-full transition-all",
              index === activeIndex ? "w-6 bg-foreground" : "w-1.5 bg-border",
            )}
          />
        ))}
      </div>
    </div>
  );
};

"use client";

import { useEffect, useState } from "react";
import Image from "next/image";

import { Link } from "@/components/link";
import { articleDetailPath } from "@/features/articles/api/article.utils";

import type { NewsRotatorProps } from "@/features/home/components/landing-news/components/news-rotator/types";

const NEWS_IMAGE_SIZES = "(max-width: 28rem) 100vw, 28rem";
const ROTATE_MS = 5000;
const FADE_MS = 350;

export const NewsRotator = ({ items }: NewsRotatorProps) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isVisible, setIsVisible] = useState(true);

  useEffect(() => {
    if (items.length <= 1) return;

    const interval = setInterval(() => {
      setIsVisible(false);

      window.setTimeout(() => {
        setCurrentIndex((prev) => (prev + 1) % items.length);
        setIsVisible(true);
      }, FADE_MS);
    }, ROTATE_MS);

    return () => clearInterval(interval);
  }, [items.length]);

  const currentItem = items[currentIndex];
  if (!currentItem) return null;

  return (
    <div className="relative h-[245px] overflow-hidden">
      <div
        className={`absolute inset-0 h-full w-full transition-opacity duration-500 ${
          isVisible ? "opacity-100" : "opacity-0"
        }`}
      >
        <Link
          href={articleDetailPath(currentItem.id)}
          className="relative block h-full w-full"
        >
          <Image
            src={currentItem.coverImageUrl}
            alt={currentItem.title}
            fill
            sizes={NEWS_IMAGE_SIZES}
            className="object-cover"
            priority={currentIndex === 0}
          />

          <div className="absolute bottom-0 left-0 right-0 flex h-20 items-center bg-gradient-to-t from-black/90 via-black/70 to-transparent px-2">
            <span className="line-clamp-2 text-xs font-bold text-white">
              {currentItem.title}
            </span>
          </div>
        </Link>
      </div>
    </div>
  );
};

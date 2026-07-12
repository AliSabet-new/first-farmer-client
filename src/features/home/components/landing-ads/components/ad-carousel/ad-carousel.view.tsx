"use client";

import { AdCard } from "@/features/home/components/landing-ads/components/ad-card";

import type { AdCarouselProps } from "@/features/home/components/landing-ads/components/ad-carousel/types";

export const AdCarousel = ({ items }: AdCarouselProps) => {
  return (
    <ul className="grid grid-cols-2 gap-2.5">
      {items.map((item) => (
        <li key={item.id} className="min-w-0">
          <AdCard item={item} />
        </li>
      ))}
    </ul>
  );
};

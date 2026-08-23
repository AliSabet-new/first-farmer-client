"use client";

import { LandingSectionHeader } from "@/features/home/components/landing-section-header.view";
import { HotSearchCarousel } from "@/features/home/components/landing-hot-searches/components/hot-search-carousel.view";
import { useLandingHotSearches } from "@/features/home/components/landing-hot-searches/api/use-landing-hot-searches.api";
import { LandingHotSearchesShimmer } from "@/features/home/components/landing-shimmers";

export const LandingHotSearches = () => {
  const { data: items = [], isLoading } = useLandingHotSearches();

  if (isLoading) {
    return <LandingHotSearchesShimmer />;
  }

  if (items.length === 0) {
    return null;
  }

  return (
    <section
      aria-label="جستجوهای پرطرفدار 🔥"
      className="mx-auto w-full max-w-md py-3"
    >
      <LandingSectionHeader title="جستجوهای پرطرفدار 🔥" />

      <div className="mt-3 overflow-x-clip px-3">
        <HotSearchCarousel items={items} />
      </div>
    </section>
  );
};

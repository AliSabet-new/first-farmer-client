"use client";

import { LandingSectionHeader } from "@/features/home/components/landing-section-header.view";
import { AdCarousel } from "@/features/home/components/landing-ads/components/ad-carousel";
import { useLandingAds } from "@/features/home/components/landing-ads/api/use-landing-ads.api";
import type { LandingAdItem } from "@/features/home/components/landing-ads/api/landing-ads.types";
import { LandingCarouselShimmer } from "@/features/home/components/landing-shimmers";

export const LandingAds = ({
  initialData,
}: {
  initialData?: LandingAdItem[];
}) => {
  const { data: items = [], isLoading } = useLandingAds(initialData);

  if (isLoading) {
    return <LandingCarouselShimmer />;
  }

  if (items.length === 0) {
    return null;
  }

  return (
    <section aria-label="آگهی‌ها" className="mx-auto w-full max-w-md py-3">
      <LandingSectionHeader title="جدیدترین آگهی‌ها" href="/ads" />

      <div className="mt-3 overflow-x-clip px-3">
        <AdCarousel items={items} />
      </div>
    </section>
  );
};

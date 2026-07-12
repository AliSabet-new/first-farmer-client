"use client";

import { LandingSectionHeader } from "@/features/home/components/landing-section-header.view";
import { AdCarousel } from "@/features/home/components/landing-ads/components/ad-carousel";
import { useLandingAds } from "@/features/home/components/landing-ads/api/use-landing-ads.api";

export const LandingAds = () => {
  const { data: items = [] } = useLandingAds();

  if (items.length === 0) {
    return null;
  }

  return (
    <section aria-label="آگهی‌ها" className="mx-auto w-full max-w-md py-2">
      <LandingSectionHeader
        title="جدیدترین آگهی‌ها"
        href="/ads"
        subtitle="فروش راحت با اول کشاورز"
      />

      <div className="mt-3 px-3">
        <AdCarousel items={items} />
      </div>
    </section>
  );
};

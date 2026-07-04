"use client";

import { BannerCarousel } from "@/features/home/components/landing-banner/components/banner-carousel";
import { useLandingBanners } from "@/features/home/components/landing-banner/api/use-landing-banners.api";

export const LandingBanner = () => {
  const { data: items = [] } = useLandingBanners();

  if (items.length === 0) {
    return null;
  }

  return (
    <section className="mx-auto w-full max-w-md px-2 py-2">
      <BannerCarousel items={items} />
    </section>
  );
};

"use client";

import { BannerCarousel } from "@/features/home/components/landing-banner/components/banner-carousel";
import { useLandingBanners } from "@/features/home/components/landing-banner/api/use-landing-banners.api";
import { LandingBannerShimmer } from "@/features/home/components/landing-shimmers";

export const LandingBanner = () => {
  const { data: items = [], isLoading } = useLandingBanners();

  if (isLoading) {
    return <LandingBannerShimmer />;
  }

  if (items.length === 0) {
    return null;
  }

  return (
    <section
      aria-label="بنرهای اصلی"
      className="mx-auto w-full max-w-md overflow-hidden"
    >
      <BannerCarousel items={items} />
    </section>
  );
};

"use client";

import { BannerCarousel } from "@/features/home/components/landing-banner/components/banner-carousel";
import { useLandingBanners } from "@/features/home/components/landing-banner/api/use-landing-banners.api";

export const LandingBanner = () => {
  const { data: items = [] } = useLandingBanners();

  if (items.length === 0) {
    return null;
  }

  return (
    <section
      aria-label="بنرهای اصلی"
      className="mx-auto w-full max-w-md overflow-x-clip pt-1.5 pb-0.5"
    >
      <BannerCarousel items={items} />
    </section>
  );
};

"use client";

import { PromoBannerCarousel } from "@/features/home/components/landing-promo-banners/components/promo-banner-carousel";
import { useLandingPromoBanners } from "@/features/home/components/landing-promo-banners/api/use-landing-promo-banners.api";

export const LandingPromoBanners = () => {
  const { data: items = [] } = useLandingPromoBanners();

  if (items.length === 0) {
    return null;
  }

  return (
    <section
      aria-label="بنرهای دعوت"
      className="mx-auto w-full max-w-md px-2 py-2 pb-10"
    >
      <PromoBannerCarousel items={items} />
    </section>
  );
};

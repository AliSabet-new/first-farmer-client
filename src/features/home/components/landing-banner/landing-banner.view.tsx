"use client";

import dynamic from "next/dynamic";
import { useState } from "react";

import { LandingBannerPlaceholder } from "@/features/home/components/landing-banner/components/landing-banner-placeholder.view";
import { BannerFirstSlide } from "@/features/home/components/landing-banner/components/banner-carousel/banner-first-slide.view";
import { useLandingBanners } from "@/features/home/components/landing-banner/api/use-landing-banners.api";
import type { LandingBannerItem } from "@/features/home/components/landing-banner/api/landing-banner.types";
import { LANDING_BANNER_UPLOAD } from "@/features/home/components/landing-banner/landing-banner.constants";
import { cn } from "@/lib/utils";

const BannerCarousel = dynamic(
  () =>
    import(
      "@/features/home/components/landing-banner/components/banner-carousel/banner-carousel.view"
    ).then((mod) => mod.BannerCarousel),
  { ssr: false },
);

export const LandingBanner = ({
  initialData,
}: {
  initialData?: LandingBannerItem[];
}) => {
  const { data: items = [], isLoading } = useLandingBanners(initialData);
  const [heroReady, setHeroReady] = useState(false);
  const [swiperReady, setSwiperReady] = useState(false);
  const hasItems = items.length > 0;
  const first = items[0];
  const useSwiper = items.length > 1;
  const showStatic = Boolean(first) && (!useSwiper || !swiperReady);

  if (!isLoading && !hasItems) {
    return null;
  }

  return (
    <section
      aria-label="بنرهای اصلی"
      aria-busy={!heroReady || undefined}
      className="mx-auto w-full max-w-md overflow-hidden"
    >
      <div
        className="relative w-full overflow-hidden"
        style={{ aspectRatio: LANDING_BANNER_UPLOAD.aspectRatio }}
      >
        <LandingBannerPlaceholder
          animate={!heroReady}
          className={cn(
            "z-0 transition-opacity duration-500 ease-out",
            heroReady ? "opacity-0" : "opacity-100",
          )}
        />

        {first ? (
          <div
            className={cn(
              "absolute inset-0 z-10 transition-opacity duration-500 ease-out",
              heroReady ? "opacity-100" : "opacity-0",
            )}
          >
            {showStatic ? (
              <BannerFirstSlide
                item={first}
                onHeroReady={() => setHeroReady(true)}
              />
            ) : null}

            {useSwiper ? (
              <div
                className={cn(
                  "absolute inset-0",
                  swiperReady
                    ? "opacity-100"
                    : "pointer-events-none opacity-0",
                )}
              >
                <BannerCarousel
                  items={items}
                  skipFirstSlideReady
                  onCarouselReady={() => {
                    setSwiperReady(true);
                    setHeroReady(true);
                  }}
                />
              </div>
            ) : null}
          </div>
        ) : null}
      </div>
    </section>
  );
};

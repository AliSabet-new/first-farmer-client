"use client";

import dynamic from "next/dynamic";

import { LandingTop } from "@/features/home/components/landing-top";
import { LandingServices } from "@/features/home/components/landing-services";
import { LandingLazySection } from "@/features/home/components/landing-lazy-section";
import {
  LandingBannerShimmer,
  LandingCarouselShimmer,
  LandingMarketPricesShimmer,
  LandingNewsShimmer,
} from "@/features/home/components/landing-shimmers";

const LandingBanner = dynamic(
  () =>
    import("@/features/home/components/landing-banner").then((mod) => ({
      default: mod.LandingBanner,
    })),
  { loading: () => <LandingBannerShimmer />, ssr: false },
);

const LandingOwnerProducts = dynamic(
  () =>
    import("@/features/home/components/landing-owner-products").then((mod) => ({
      default: mod.LandingOwnerProducts,
    })),
  { loading: () => <LandingCarouselShimmer />, ssr: false },
);

const LandingMarketPrices = dynamic(
  () =>
    import("@/features/home/components/landing-market-prices").then((mod) => ({
      default: mod.LandingMarketPrices,
    })),
  { loading: () => <LandingMarketPricesShimmer />, ssr: false },
);

const LandingSpecialSales = dynamic(
  () =>
    import("@/features/home/components/landing-special-sales").then((mod) => ({
      default: mod.LandingSpecialSales,
    })),
  { loading: () => <LandingCarouselShimmer />, ssr: false },
);

const LandingAds = dynamic(
  () =>
    import("@/features/home/components/landing-ads").then((mod) => ({
      default: mod.LandingAds,
    })),
  { loading: () => <LandingCarouselShimmer />, ssr: false },
);

const LandingNews = dynamic(
  () =>
    import("@/features/home/components/landing-news").then((mod) => ({
      default: mod.LandingNews,
    })),
  { loading: () => <LandingNewsShimmer />, ssr: false },
);

const LandingEvents = dynamic(
  () =>
    import("@/features/home/components/landing-events").then((mod) => ({
      default: mod.LandingEvents,
    })),
  {
    loading: () => <LandingCarouselShimmer withPrice={false} />,
    ssr: false,
  },
);

export const LandingPageContent = () => {
  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-md flex-col gap-1 pt-17 pb-28">
      {/* Above the fold — load immediately */}
      <LandingTop />
      <LandingBanner />
      <LandingServices />

      {/* Below the fold — code-split + viewport-gated fetch */}
      <LandingLazySection fallback={<LandingCarouselShimmer />}>
        <LandingOwnerProducts />
      </LandingLazySection>

      <LandingLazySection fallback={<LandingMarketPricesShimmer />}>
        <LandingMarketPrices />
      </LandingLazySection>

      <LandingLazySection fallback={<LandingCarouselShimmer />}>
        <LandingSpecialSales />
      </LandingLazySection>

      <LandingLazySection fallback={<LandingCarouselShimmer />}>
        <LandingAds />
      </LandingLazySection>

      <LandingLazySection fallback={<LandingNewsShimmer />}>
        <LandingNews />
      </LandingLazySection>

      <LandingLazySection fallback={<LandingCarouselShimmer withPrice={false} />}>
        <LandingEvents />
      </LandingLazySection>
    </main>
  );
};

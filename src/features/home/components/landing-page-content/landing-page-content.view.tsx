"use client";

import { useEffect } from "react";
import dynamic from "next/dynamic";

import { LandingTop } from "@/features/home/components/landing-top";
import { LandingServices } from "@/features/home/components/landing-services";
import { LandingNewestSuppliers } from "@/features/home/components/landing-newest-suppliers";
import { LandingKnowledge } from "@/features/home/components/landing-knowledge";
import { LandingLazySection } from "@/features/home/components/landing-lazy-section";
import { LandingAbout } from "@/features/home/components/landing-about";
import { LandingTrustSeals } from "@/features/home/components/landing-trust-seals";
import { LandingPopup } from "@/features/home/components/landing-popup";
import { captureReferralFromSearch } from "@/features/referral/api/use-referral.api";
import {
  LandingBannerShimmer,
  LandingCarouselShimmer,
  LandingHotSearchesShimmer,
  LandingMarketPricesShimmer,
  LandingNewsShimmer,
} from "@/features/home/components/landing-shimmers";
import { captureAppShellHint } from "@/lib/app-shell";

const LandingBanner = dynamic(
  () =>
    import("@/features/home/components/landing-banner").then((mod) => ({
      default: mod.LandingBanner,
    })),
  { loading: () => <LandingBannerShimmer /> },
);

const LandingSpecialSales = dynamic(
  () =>
    import("@/features/home/components/landing-special-sales").then((mod) => ({
      default: mod.LandingSpecialSales,
    })),
  { loading: () => <LandingCarouselShimmer withPrice />, ssr: false },
);

const LandingHotSearches = dynamic(
  () =>
    import("@/features/home/components/landing-hot-searches").then((mod) => ({
      default: mod.LandingHotSearches,
    })),
  { loading: () => <LandingHotSearchesShimmer />, ssr: false },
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
  useEffect(() => {
    captureAppShellHint();
    captureReferralFromSearch(window.location.search);
  }, []);

  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-md flex-col gap-1 pt-14 pb-16">
      <LandingPopup />
      <LandingTop />
      <LandingBanner />
      <LandingServices />
      <LandingNewestSuppliers />
      <LandingKnowledge />

      {/* Below the fold — code-split + viewport-gated fetch */}
      <LandingLazySection fallback={<LandingCarouselShimmer />}>
        <LandingOwnerProducts />
      </LandingLazySection>

      <LandingLazySection fallback={<LandingMarketPricesShimmer />}>
        <LandingMarketPrices />
      </LandingLazySection>

      <LandingLazySection fallback={<LandingCarouselShimmer />}>
        <LandingAds />
      </LandingLazySection>

      <LandingLazySection fallback={<LandingNewsShimmer />}>
        <LandingNews />
      </LandingLazySection>

      <LandingLazySection
        fallback={<LandingCarouselShimmer withPrice={false} />}
      >
        <LandingEvents />
      </LandingLazySection>

      <LandingLazySection fallback={<LandingHotSearchesShimmer />}>
        <LandingHotSearches />
      </LandingLazySection>

      {/* Desktop browser only — hidden in PWA / TWA / narrow viewports */}
      <LandingAbout />
      <LandingTrustSeals />
    </main>
  );
};

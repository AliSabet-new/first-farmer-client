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
import { LandingBanner } from "@/features/home/components/landing-banner";
import {
  LandingCarouselShimmer,
  LandingHotSearchesShimmer,
  LandingMarketPricesShimmer,
  LandingNewsShimmer,
} from "@/features/home/components/landing-shimmers";
import { captureAppShellHint } from "@/lib/app-shell";
import { useLandingBelowFold } from "@/features/home/api/landing-below-fold.api";

import type { LandingBannerItem } from "@/features/home/components/landing-banner/api/landing-banner.types";
import type { LandingNewestSupplier } from "@/features/home/components/landing-newest-suppliers/api/use-landing-newest-suppliers.api";
import type { LandingStoryListItem } from "@/features/home/components/landing-stories/api/use-landing-video-stories.api";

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

type LandingPageContentProps = {
  banners?: LandingBannerItem[];
  stories?: LandingStoryListItem[];
  newestSuppliers?: LandingNewestSupplier[];
};

const BelowFoldOwnerProducts = () => {
  const { data, isPending } = useLandingBelowFold();
  if (isPending || !data) return <LandingCarouselShimmer />;
  return <LandingOwnerProducts initialData={data.ownerProducts} />;
};

const BelowFoldMarketPrices = () => {
  const { data, isPending } = useLandingBelowFold();
  if (isPending || !data) return <LandingMarketPricesShimmer />;
  return <LandingMarketPrices initialData={data.marketPrices} />;
};

const BelowFoldAds = () => {
  const { data, isPending } = useLandingBelowFold();
  if (isPending || !data) return <LandingCarouselShimmer />;
  return <LandingAds initialData={data.ads} />;
};

const BelowFoldNews = () => {
  const { data, isPending } = useLandingBelowFold();
  if (isPending || !data) return <LandingNewsShimmer />;
  return <LandingNews initialData={data.news} />;
};

const BelowFoldEvents = () => {
  const { data, isPending } = useLandingBelowFold();
  if (isPending || !data) return <LandingCarouselShimmer withPrice={false} />;
  return <LandingEvents initialData={data.events} />;
};

const BelowFoldHotSearches = () => {
  const { data, isPending } = useLandingBelowFold();
  if (isPending || !data) return <LandingHotSearchesShimmer />;
  return <LandingHotSearches initialData={data.hotSearches} />;
};

export const LandingPageContent = ({
  banners,
  stories,
  newestSuppliers,
}: LandingPageContentProps) => {
  useEffect(() => {
    captureAppShellHint();
    captureReferralFromSearch(window.location.search);
  }, []);

  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-md flex-col gap-1 pt-14 pb-16">
      <LandingPopup />
      <LandingTop initialStories={stories} />
      <LandingBanner initialData={banners} />
      <LandingServices />

      <LandingLazySection fallback={<LandingCarouselShimmer />}>
        <BelowFoldOwnerProducts />
      </LandingLazySection>

      <LandingNewestSuppliers initialData={newestSuppliers} />
      <LandingKnowledge />

      {/* Below the fold — shared aggregate, progressive reveal */}
      <LandingLazySection fallback={<LandingMarketPricesShimmer />}>
        <BelowFoldMarketPrices />
      </LandingLazySection>

      <LandingLazySection fallback={<LandingCarouselShimmer />}>
        <BelowFoldAds />
      </LandingLazySection>

      <LandingLazySection fallback={<LandingNewsShimmer />}>
        <BelowFoldNews />
      </LandingLazySection>

      <LandingLazySection
        fallback={<LandingCarouselShimmer withPrice={false} />}
      >
        <BelowFoldEvents />
      </LandingLazySection>

      <LandingLazySection fallback={<LandingHotSearchesShimmer />}>
        <BelowFoldHotSearches />
      </LandingLazySection>

      {/* Desktop browser only — hidden in PWA / TWA / narrow viewports */}
      <LandingAbout />
      <LandingTrustSeals />
    </main>
  );
};

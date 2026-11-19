"use client";

import dynamic from "next/dynamic";

import { LandingLazySection } from "@/features/home/components/landing-lazy-section";
import { LandingAbout } from "@/features/home/components/landing-about";
import { LandingTrustSeals } from "@/features/home/components/landing-trust-seals";
import {
  LandingCarouselShimmer,
  LandingHotSearchesShimmer,
  LandingMarketPricesShimmer,
  LandingNewsShimmer,
} from "@/features/home/components/landing-shimmers";
import { useLandingBelowFold } from "@/features/home/api/landing-below-fold.api";
import { getLandingLiteMode } from "@/lib/network-connection";

const LandingHotSearches = dynamic(
  () =>
    import("@/features/home/components/landing-hot-searches").then((mod) => ({
      default: mod.LandingHotSearches,
    })),
  { loading: () => <LandingHotSearchesShimmer />, ssr: false },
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

/**
 * Market → hot-searches + desktop about/trust.
 * Isolated client chunk so above-fold home does not pull these graphs eagerly.
 * (Owner products stays above newest-suppliers — see landing mid-rail.)
 */
export const LandingBelowFoldRail = () => {
  const lite = getLandingLiteMode();
  const rootMargin = lite ? "0px 0px" : "120px 0px";

  return (
    <>
      <LandingLazySection
        fallback={<LandingMarketPricesShimmer />}
        rootMargin={rootMargin}
      >
        <BelowFoldMarketPrices />
      </LandingLazySection>

      <LandingLazySection
        fallback={<LandingCarouselShimmer />}
        rootMargin={rootMargin}
      >
        <BelowFoldAds />
      </LandingLazySection>

      <LandingLazySection
        fallback={<LandingNewsShimmer />}
        rootMargin={rootMargin}
      >
        <BelowFoldNews />
      </LandingLazySection>

      <LandingLazySection
        fallback={<LandingCarouselShimmer withPrice={false} />}
        rootMargin={rootMargin}
      >
        <BelowFoldEvents />
      </LandingLazySection>

      <LandingLazySection
        fallback={<LandingHotSearchesShimmer />}
        rootMargin={rootMargin}
      >
        <BelowFoldHotSearches />
      </LandingLazySection>

      <LandingAbout />
      <LandingTrustSeals />
    </>
  );
};

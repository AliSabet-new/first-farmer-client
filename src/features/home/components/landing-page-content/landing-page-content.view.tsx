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

import type { LandingAdItem } from "@/features/home/components/landing-ads/api/landing-ads.types";
import type { LandingBannerItem } from "@/features/home/components/landing-banner/api/landing-banner.types";
import type { LandingEventItem } from "@/features/home/components/landing-events/api/landing-events.types";
import type { LandingHotSearchItem } from "@/features/home/components/landing-hot-searches/api/landing-hot-searches.types";
import type { LandingMarketPriceItem } from "@/features/home/components/landing-market-prices/api/landing-market-prices.types";
import type { LandingNewsItem } from "@/features/home/components/landing-news/api/landing-news.types";
import type { LandingNewestSupplier } from "@/features/home/components/landing-newest-suppliers/api/use-landing-newest-suppliers.api";
import type { LandingOwnerProductItem } from "@/features/home/components/landing-owner-products/api/landing-owner-products.types";
import type { LandingPopup as LandingPopupItem } from "@/features/home/components/landing-popup/api/use-landing-popups.api";
import type { LandingVideoStory } from "@/features/home/components/landing-stories/api/use-landing-video-stories.api";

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

type LandingPageContentProps = {
  banners?: LandingBannerItem[];
  stories?: LandingVideoStory[];
  newestSuppliers?: LandingNewestSupplier[];
  popups?: LandingPopupItem[];
  ownerProducts?: LandingOwnerProductItem[];
  marketPrices?: LandingMarketPriceItem[];
  ads?: LandingAdItem[];
  news?: LandingNewsItem[];
  events?: LandingEventItem[];
  hotSearches?: LandingHotSearchItem[];
};

export const LandingPageContent = ({
  banners,
  stories,
  newestSuppliers,
  popups,
  ownerProducts,
  marketPrices,
  ads,
  news,
  events,
  hotSearches,
}: LandingPageContentProps) => {
  useEffect(() => {
    captureAppShellHint();
    captureReferralFromSearch(window.location.search);
  }, []);

  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-md flex-col gap-1 pt-14 pb-16">
      <LandingPopup initialData={popups} />
      <LandingTop initialStories={stories} />
      <LandingBanner initialData={banners} />
      <LandingServices />
      <LandingNewestSuppliers initialData={newestSuppliers} />
      <LandingKnowledge />

      {/* Below the fold — code-split + viewport-gated fetch */}
      <LandingLazySection fallback={<LandingCarouselShimmer />}>
        <LandingOwnerProducts initialData={ownerProducts} />
      </LandingLazySection>

      <LandingLazySection fallback={<LandingMarketPricesShimmer />}>
        <LandingMarketPrices initialData={marketPrices} />
      </LandingLazySection>

      <LandingLazySection fallback={<LandingCarouselShimmer />}>
        <LandingAds initialData={ads} />
      </LandingLazySection>

      <LandingLazySection fallback={<LandingNewsShimmer />}>
        <LandingNews initialData={news} />
      </LandingLazySection>

      <LandingLazySection
        fallback={<LandingCarouselShimmer withPrice={false} />}
      >
        <LandingEvents initialData={events} />
      </LandingLazySection>

      <LandingLazySection fallback={<LandingHotSearchesShimmer />}>
        <LandingHotSearches initialData={hotSearches} />
      </LandingLazySection>

      {/* Desktop browser only — hidden in PWA / TWA / narrow viewports */}
      <LandingAbout />
      <LandingTrustSeals />
    </main>
  );
};

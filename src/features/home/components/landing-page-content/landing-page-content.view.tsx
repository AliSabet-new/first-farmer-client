import { Suspense } from "react";

import { LandingBanner } from "@/features/home/components/landing-banner";
import { LandingBootstrapEffects } from "@/features/home/components/landing-bootstrap-effects";
import { LandingBelowFoldRailLazy } from "@/features/home/components/landing-below-fold-rail/landing-below-fold-rail-lazy.view";
import { LandingKnowledge } from "@/features/home/components/landing-knowledge";
import { LandingNewestSuppliers } from "@/features/home/components/landing-newest-suppliers";
import { LandingOwnerProductsSlot } from "@/features/home/components/landing-owner-products-slot";
import { LandingPopup } from "@/features/home/components/landing-popup";
import { LandingServices } from "@/features/home/components/landing-services";
import {
  LandingBannerShimmer,
  LandingCarouselShimmer,
  LandingNewestSuppliersShimmer,
  LandingStoriesShimmer,
} from "@/features/home/components/landing-shimmers";
import { LandingTop } from "@/features/home/components/landing-top";
import {
  loadLandingBannersForLcp,
  loadLandingInitialData,
} from "@/features/home/landing-initial-data.server";

const LandingStoriesSlot = async () => {
  const { stories } = await loadLandingInitialData();
  return <LandingTop initialStories={stories} />;
};

const LandingBannerSlot = async () => {
  const banners = await loadLandingBannersForLcp();
  const firstUrl = banners[0]?.imageUrl;

  return (
    <>
      {firstUrl ? (
        <link
          rel="preload"
          as="image"
          href={firstUrl}
          fetchPriority="high"
          imageSizes="(max-width: 28rem) 100vw, 28rem"
        />
      ) : null}
      <LandingBanner initialData={banners} />
    </>
  );
};

const LandingMidAndBelow = async () => {
  const { newestSuppliers } = await loadLandingInitialData();

  return (
    <>
      <LandingOwnerProductsSlot />
      <LandingNewestSuppliers initialData={newestSuppliers} />
      <LandingKnowledge />
      <LandingBelowFoldRailLazy />
    </>
  );
};

const LandingMidFallback = () => (
  <>
    <LandingCarouselShimmer />
    <LandingNewestSuppliersShimmer />
  </>
);

/**
 * RSC shell: services stream with the first HTML; banner uses a parallel
 * `/landing/banners` Suspense; bootstrap only gates stories + suppliers.
 * Below-fold is a separate dynamically imported client chunk.
 * Lite-mode deferrals run on the client (Save-Data / 2G) so ISR `revalidate`
 * stays intact — reading request headers here would force dynamic rendering.
 */
export const LandingPageContent = async () => {
  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-md flex-col gap-1 pt-14 pb-16">
      <LandingBootstrapEffects />
      <LandingPopup />
      <Suspense fallback={<LandingStoriesShimmer />}>
        <LandingStoriesSlot />
      </Suspense>
      <Suspense fallback={<LandingBannerShimmer />}>
        <LandingBannerSlot />
      </Suspense>
      <LandingServices />
      <Suspense fallback={<LandingMidFallback />}>
        <LandingMidAndBelow />
      </Suspense>
    </main>
  );
};

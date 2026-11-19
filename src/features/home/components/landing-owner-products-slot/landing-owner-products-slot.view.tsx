"use client";

import dynamic from "next/dynamic";

import { LandingLazySection } from "@/features/home/components/landing-lazy-section";
import { LandingCarouselShimmer } from "@/features/home/components/landing-shimmers";
import { useLandingBelowFold } from "@/features/home/api/landing-below-fold.api";
import { getLandingLiteMode } from "@/lib/network-connection";

const LandingOwnerProducts = dynamic(
  () =>
    import("@/features/home/components/landing-owner-products").then((mod) => ({
      default: mod.LandingOwnerProducts,
    })),
  { loading: () => <LandingCarouselShimmer />, ssr: false },
);

const BelowFoldOwnerProducts = () => {
  const { data, isPending } = useLandingBelowFold();
  if (isPending || !data) return <LandingCarouselShimmer />;
  return <LandingOwnerProducts initialData={data.ownerProducts} />;
};

/** Owner products between services and newest-suppliers — same order as before. */
export const LandingOwnerProductsSlot = () => {
  const lite = getLandingLiteMode();
  return (
    <LandingLazySection
      fallback={<LandingCarouselShimmer />}
      rootMargin={lite ? "0px 0px" : "120px 0px"}
    >
      <BelowFoldOwnerProducts />
    </LandingLazySection>
  );
};

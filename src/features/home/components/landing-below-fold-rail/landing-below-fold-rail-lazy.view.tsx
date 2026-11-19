"use client";

import dynamic from "next/dynamic";

import { LandingCarouselShimmer } from "@/features/home/components/landing-shimmers";

export const LandingBelowFoldRailLazy = dynamic(
  () =>
    import("@/features/home/components/landing-below-fold-rail/landing-below-fold-rail.view").then(
      (mod) => ({ default: mod.LandingBelowFoldRail }),
    ),
  {
    loading: () => (
      <>
        <LandingCarouselShimmer />
        <LandingCarouselShimmer />
      </>
    ),
    ssr: false,
  },
);

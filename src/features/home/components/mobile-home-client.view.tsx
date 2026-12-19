"use client";

import dynamic from "next/dynamic";

import { LandingHomeSkeleton } from "@/features/home/components/landing-home-skeleton";

const MobileHomeCached = dynamic(
  () =>
    import("@/features/home/components/mobile-home-cached.view").then((mod) => ({
      default: mod.MobileHomeCached,
    })),
  {
    ssr: false,
    loading: () => <LandingHomeSkeleton />,
  },
);

/** Client-only mount so IndexedDB restore never fights SSR HTML. */
export const MobileHomeClient = () => {
  return <MobileHomeCached />;
};

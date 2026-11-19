import "server-only";

import { cache } from "react";

import { fetchLandingBootstrap } from "@/features/home/api/landing-bootstrap.api";
import { normalizeLandingBanners } from "@/features/home/components/landing-banner/api/normalize-landing-banners";
import type { LandingBannersApiResponse } from "@/features/home/components/landing-banner/api/landing-banner.types";
import { landingGet } from "@/features/home/landing-query";

/** Deduped across nested Suspense slots on `/`. */
export const loadLandingInitialData = cache(async () => {
  try {
    return await fetchLandingBootstrap();
  } catch {
    return {
      banners: undefined,
      stories: undefined,
      newestSuppliers: undefined,
    };
  }
});

/** Parallel LCP path — dedicated banners endpoint, not blocked on suppliers. */
export const loadLandingBannersForLcp = cache(async () => {
  try {
    const response = await landingGet<LandingBannersApiResponse>(
      "/landing/banners",
    );
    return normalizeLandingBanners(response?.data?.items ?? []);
  } catch {
    return [];
  }
});

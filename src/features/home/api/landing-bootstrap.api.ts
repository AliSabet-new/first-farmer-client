import type { LandingBannerApiItem } from "@/features/home/components/landing-banner/api/landing-banner.types";
import type { LandingBannerItem } from "@/features/home/components/landing-banner/api/landing-banner.types";
import { normalizeLandingBanners } from "@/features/home/components/landing-banner/api/use-landing-banners.api";
import type { LandingNewestSupplier } from "@/features/home/components/landing-newest-suppliers/api/use-landing-newest-suppliers.api";
import {
  normalizeLandingPopups,
  type LandingPopup,
  type LandingPopupApiItem,
} from "@/features/home/components/landing-popup/api/use-landing-popups.api";
import {
  normalizeLandingVideoStories,
  type LandingVideoStory,
} from "@/features/home/components/landing-stories/api/use-landing-video-stories.api";
import { landingGet } from "@/features/home/landing-query";

type LandingBootstrapResponse = {
  status: string;
  data?: {
    banners?: { items?: LandingBannerApiItem[] };
    popups?: { items?: LandingPopupApiItem[] };
    stories?: { items?: LandingVideoStory[] };
    newestSuppliers?: { items?: LandingNewestSupplier[] };
  };
};

export type LandingBootstrapData = {
  banners: LandingBannerItem[];
  stories: LandingVideoStory[];
  newestSuppliers: LandingNewestSupplier[];
  popups: LandingPopup[];
};

export const fetchLandingBootstrap = async (): Promise<LandingBootstrapData> => {
  const response = await landingGet<LandingBootstrapResponse>("/landing/bootstrap");
  const data = response?.data;

  return {
    banners: normalizeLandingBanners(data?.banners?.items ?? []),
    stories: normalizeLandingVideoStories(data?.stories?.items),
    newestSuppliers: data?.newestSuppliers?.items ?? [],
    popups: normalizeLandingPopups(data?.popups?.items),
  };
};

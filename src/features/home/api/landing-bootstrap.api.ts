import type { LandingBannerApiItem } from "@/features/home/components/landing-banner/api/landing-banner.types";
import type { LandingBannerItem } from "@/features/home/components/landing-banner/api/landing-banner.types";
import { normalizeLandingBanners } from "@/features/home/components/landing-banner/api/normalize-landing-banners";
import type { LandingNewestSupplier } from "@/features/home/components/landing-newest-suppliers/api/use-landing-newest-suppliers.api";
import type { LandingStoryListItem } from "@/features/home/components/landing-stories/api/use-landing-video-stories.api";
import { landingGet } from "@/features/home/landing-query";

type LandingBootstrapResponse = {
  status: string;
  data?: {
    banners?: { items?: LandingBannerApiItem[] };
    stories?: { items?: LandingStoryListItem[] };
    newestSuppliers?: { items?: LandingNewestSupplier[] };
  };
};

export type LandingBootstrapData = {
  banners: LandingBannerItem[];
  stories: LandingStoryListItem[];
  newestSuppliers: LandingNewestSupplier[];
};

const normalizeStoryList = (
  items: LandingStoryListItem[] | undefined,
): LandingStoryListItem[] =>
  (items ?? []).flatMap((item) => {
    const coverUrl = item.coverUrl?.trim();
    if (!coverUrl || !item.id || !item.title?.trim()) return [];
    return [
      {
        id: String(item.id),
        title: item.title.trim(),
        linkUrl: item.linkUrl ?? null,
        coverUrl,
      },
    ];
  });

export const fetchLandingBootstrap = async (): Promise<LandingBootstrapData> => {
  const response = await landingGet<LandingBootstrapResponse>("/landing/bootstrap");
  const data = response?.data;

  return {
    banners: normalizeLandingBanners(data?.banners?.items ?? []),
    stories: normalizeStoryList(data?.stories?.items),
    newestSuppliers: data?.newestSuppliers?.items ?? [],
  };
};

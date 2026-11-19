import { useQuery } from "@tanstack/react-query";

import { landingGet, withLandingCache } from "@/features/home/landing-query";
import { normalizeLandingBanners } from "@/features/home/components/landing-banner/api/normalize-landing-banners";

import type {
  LandingBannerItem,
  LandingBannersApiResponse,
} from "@/features/home/components/landing-banner/api/landing-banner.types";

export { normalizeLandingBanners } from "@/features/home/components/landing-banner/api/normalize-landing-banners";

export const fetchLandingBanners = async () => {
  const response = await landingGet<LandingBannersApiResponse>("/landing/banners");
  return normalizeLandingBanners(response?.data?.items ?? []);
};

export const useLandingBanners = (initialData?: LandingBannerItem[]) => {
  return useQuery({
    queryKey: ["landing", "banners"],
    queryFn: fetchLandingBanners,
    ...withLandingCache(initialData),
  });
};

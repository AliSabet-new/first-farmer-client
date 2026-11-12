import { useQuery } from "@tanstack/react-query";

import { landingGet, withLandingCache } from "@/features/home/landing-query";
import { resolveAdCoverUrl, resolveProductCoverUrl } from "@/features/ads/api/listing-media.utils";

import type {
  LandingHotSearchApiItem,
  LandingHotSearchItem,
  LandingHotSearchesApiResponse,
} from "@/features/home/components/landing-hot-searches/api/landing-hot-searches.types";

export const normalizeLandingHotSearchItem = (
  item: LandingHotSearchApiItem,
): LandingHotSearchItem => {
  const isProduct = item.entityType === "OWNER_PRODUCT";
  const keyword = item.searchTerm?.trim() || item.title?.trim() || "";
  const listPath = isProduct ? "/products" : "/ads";
  const href = keyword
    ? `${listPath}?search=${encodeURIComponent(keyword)}`
    : listPath;

  return {
    id: item.id,
    title: item.title?.trim() || "بدون عنوان",
    coverImageUrl: isProduct
      ? resolveProductCoverUrl(item.coverImage)
      : resolveAdCoverUrl(item.coverImage),
    cityName: item.cityName ?? item.locationLabel,
    href,
    entityType: item.entityType,
  };
};

export const normalizeLandingHotSearches = (
  items: LandingHotSearchApiItem[] | undefined,
) => (items ?? []).map(normalizeLandingHotSearchItem);

export const fetchLandingHotSearches = async () => {
  const response = await landingGet<LandingHotSearchesApiResponse>(
    "/landing/hot-searches",
  );
  return normalizeLandingHotSearches(response?.data?.items);
};

export const useLandingHotSearches = (initialData?: LandingHotSearchItem[]) => {
  return useQuery({
    queryKey: ["landing", "hot-searches"],
    queryFn: fetchLandingHotSearches,
    ...withLandingCache(initialData),
    staleTime: 5 * 60_000,
  });
};

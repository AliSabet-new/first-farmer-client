import { useQuery } from "@tanstack/react-query";

import { API_URL } from "@/constants";
import { apiRequest } from "@/lib/api-request";
import { resolveAdCoverUrl, resolveProductCoverUrl } from "@/features/ads/api/listing-media.utils";

import type {
  LandingHotSearchApiItem,
  LandingHotSearchItem,
  LandingHotSearchesApiResponse,
} from "@/features/home/components/landing-hot-searches/api/landing-hot-searches.types";

const normalizeItem = (item: LandingHotSearchApiItem): LandingHotSearchItem => {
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
    searchTerm: keyword,
  };
};

export const useLandingHotSearches = () => {
  return useQuery({
    queryKey: ["landing", "hot-searches"],
    queryFn: async () => {
      if (!API_URL) return [] as LandingHotSearchItem[];

      const response = await apiRequest<undefined, LandingHotSearchesApiResponse>(
        `${API_URL}/landing/hot-searches`,
        "GET",
      );

      return (response.data?.items ?? []).map(normalizeItem);
    },
    staleTime: 5 * 60_000,
  });
};

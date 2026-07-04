"use client";

import { useQuery } from "@tanstack/react-query";

import { API_URL } from "@/constants";
import { apiRequest } from "@/lib/api-request";

import { normalizeClassifiedFeedItem } from "@/features/ads/api/classified-feed.utils";
import type {
  ClassifiedFeedApiItem,
  ClassifiedFeedItem,
} from "@/features/ads/api/classified-feed.types";

type SpecialSalesApiResponse = {
  status: string;
  message: string;
  data: {
    items: ClassifiedFeedApiItem[];
  };
};

export const useClassifiedSpecialSalesFeed = (limit = 24) => {
  return useQuery({
    queryKey: ["classified-special-sales-feed", limit],
    queryFn: async () => {
      if (!API_URL) return [] as ClassifiedFeedItem[];

      const response = await apiRequest<undefined, SpecialSalesApiResponse>(
        `${API_URL}/classified-listings/special-sales?limit=${limit}`,
        "GET",
      );

      return (response.data?.items ?? [])
        .map(normalizeClassifiedFeedItem)
        .filter((item): item is ClassifiedFeedItem => item != null);
    },
    staleTime: 60_000,
  });
};

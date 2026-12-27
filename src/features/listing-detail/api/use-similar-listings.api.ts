"use client";

import { useQuery } from "@tanstack/react-query";

import { API_URL } from "@/constants";
import { apiRequest } from "@/lib/api-request";
import {
  normalizeClassifiedFeedItem,
} from "@/features/ads/api/classified-feed.utils";
import type { ClassifiedFeedApiItem } from "@/features/ads/api/classified-feed.types";
import {
  normalizeProductFeedItem,
} from "@/features/products/api/product-feed.utils";
import type { ProductFeedApiItem } from "@/features/products/api/product-feed.types";

type SimilarApiResponse<T> = {
  status: string;
  message: string;
  data: T[];
};

export const useSimilarAds = (listingId: number | null) => {
  return useQuery({
    queryKey: ["similar-ads", listingId],
    enabled: listingId != null && listingId > 0,
    queryFn: async () => {
      if (!API_URL || listingId == null) return [];

      const response = await apiRequest<undefined, SimilarApiResponse<ClassifiedFeedApiItem>>(
        `${API_URL}/classified-listings/${listingId}/similar`,
        "GET",
      );

      return (response.data ?? [])
        .map(normalizeClassifiedFeedItem)
        .filter((item): item is NonNullable<ReturnType<typeof normalizeClassifiedFeedItem>> => item != null);
    },
    staleTime: 5 * 60_000,
    gcTime: Infinity,
  });
};

export const useSimilarProducts = (listingId: number | null) => {
  return useQuery({
    queryKey: ["similar-products", listingId],
    enabled: listingId != null && listingId > 0,
    queryFn: async () => {
      if (!API_URL || listingId == null) return [];

      const response = await apiRequest<undefined, SimilarApiResponse<ProductFeedApiItem>>(
        `${API_URL}/owner-products/${listingId}/similar`,
        "GET",
      );

      return (response.data ?? [])
        .map(normalizeProductFeedItem)
        .filter((item): item is NonNullable<ReturnType<typeof normalizeProductFeedItem>> => item != null);
    },
    staleTime: 5 * 60_000,
    gcTime: Infinity,
  });
};

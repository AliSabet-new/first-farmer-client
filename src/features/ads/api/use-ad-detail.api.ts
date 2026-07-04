"use client";

import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";

import { API_URL } from "@/constants";
import { apiRequest } from "@/lib/api-request";

import { normalizeAdDetail } from "@/features/ads/api/ad-detail.utils";
import type { AdDetailApiResponse } from "@/features/ads/api/ad-detail.types";
import { useClassifiedCategories } from "@/features/ads/api/use-classified-categories.api";

export const useAdDetail = (adId: number | null) => {
  const { data: categories = [] } = useClassifiedCategories();

  const query = useQuery({
    queryKey: ["ad-detail", adId],
    enabled: adId != null && Number.isFinite(adId),
    queryFn: async () => {
      if (!API_URL || adId == null) {
        throw new Error("آگهی یافت نشد");
      }

      const response = await apiRequest<undefined, AdDetailApiResponse>(
        `${API_URL}/classified-listings/${adId}`,
        "GET",
      );

      return response.data;
    },
    staleTime: 60_000,
    retry: false,
  });

  const ad = useMemo(() => {
    if (!query.data) return null;

    const categoryName =
      query.data.categoryId != null
        ? categories.find((category) => category.id === query.data.categoryId)?.name ?? null
        : null;

    return normalizeAdDetail(query.data, categoryName);
  }, [query.data, categories]);

  return {
    ...query,
    ad,
    isLoading: query.isLoading,
    isError: query.isError,
  };
};

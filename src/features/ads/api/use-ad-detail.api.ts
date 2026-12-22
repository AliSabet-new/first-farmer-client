"use client";

import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";

import { API_URL } from "@/constants";
import { apiRequest } from "@/lib/api-request";

import { normalizeAdDetail } from "@/features/ads/api/ad-detail.utils";
import type { AdDetailApiResponse } from "@/features/ads/api/ad-detail.types";
import { useProductCategories } from "@/features/products/create/api/use-product-categories.api";
import { findCategoryInTree } from "@/features/category/category-attribute-fields.utils";

export const useAdDetail = (adId: number | null) => {
  const { data: categories = [] } = useProductCategories("CLASSIFIED");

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
    gcTime: Infinity,
    retry: false,
  });

  const ad = useMemo(() => {
    if (!query.data) return null;

    const category =
      query.data.categoryId != null
        ? findCategoryInTree(categories, query.data.categoryId)
        : null;

    return normalizeAdDetail(query.data, category, categories);
  }, [query.data, categories]);

  return {
    ...query,
    ad,
    isLoading: query.isLoading,
    isError: query.isError,
  };
};

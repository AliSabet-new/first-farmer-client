"use client";

import { useQuery } from "@tanstack/react-query";

import { API_URL } from "@/constants";
import { apiRequest } from "@/lib/api-request";

import { normalizeProductFeedItem } from "@/features/products/api/product-feed.utils";
import type { ProductFeedApiItem, ProductFeedItem } from "@/features/products/api/product-feed.types";

type SpecialSalesApiResponse = {
  status: string;
  message: string;
  data: {
    items: ProductFeedApiItem[];
  };
};

export const useProductSpecialSalesFeed = (limit = 24) => {
  return useQuery({
    queryKey: ["product-special-sales-feed", limit],
    queryFn: async () => {
      if (!API_URL) return [] as ProductFeedItem[];

      const response = await apiRequest<undefined, SpecialSalesApiResponse>(
        `${API_URL}/owner-products/special-sales?limit=${limit}`,
        "GET",
      );

      return (response.data?.items ?? [])
        .map(normalizeProductFeedItem)
        .filter((item): item is ProductFeedItem => item != null);
    },
    staleTime: 60_000,
  });
};

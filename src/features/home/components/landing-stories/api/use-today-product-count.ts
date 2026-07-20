"use client";

import { useQuery } from "@tanstack/react-query";

import { API_URL } from "@/constants";
import { apiRequest } from "@/lib/api-request";
import type { ProductFeedApiResponse } from "@/features/products/api/product-feed.types";

/** Fetch count of new products published today. */
export const useTodayProductCount = () => {
  return useQuery({
    queryKey: ["landing", "today-product-count"],
    queryFn: async (): Promise<number> => {
      if (!API_URL) return 0;
      try {
        const res = await apiRequest<undefined, ProductFeedApiResponse>(
          `${API_URL}/owner-products?publishedWithin=today&limit=1&page=0`,
          "GET",
        );
        return res.data?.pagination?.total ?? 0;
      } catch {
        return 0;
      }
    },
    staleTime: 5 * 60_000,
    refetchOnWindowFocus: false,
  });
};

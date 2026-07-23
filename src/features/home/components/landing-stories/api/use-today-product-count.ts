"use client";

import { useQuery } from "@tanstack/react-query";

import { API_URL } from "@/constants";
import { apiRequest } from "@/lib/api-request";
import type { ProductFeedApiResponse } from "@/features/products/api/product-feed.types";

const readTodayTotal = (payload: unknown): number => {
  if (!payload || typeof payload !== "object") return 0;

  const root = payload as Record<string, unknown>;
  const data = root.data;

  if (data && typeof data === "object") {
    const nested = data as Record<string, unknown>;
    const pagination = nested.pagination;
    if (pagination && typeof pagination === "object") {
      const total = Number((pagination as { total?: unknown }).total);
      if (Number.isFinite(total) && total >= 0) return total;
    }
  }

  return 0;
};

/** Fetch count of new products published today. */
export const useTodayProductCount = () => {
  return useQuery({
    queryKey: ["landing", "today-product-count"],
    queryFn: async (): Promise<number> => {
      if (!API_URL) return 0;
      try {
        const res = await apiRequest<undefined, ProductFeedApiResponse>(
          `${API_URL}/owner-products?publishedWithin=today&limit=1&page=0&sort=newest`,
          "GET",
        );
        return readTodayTotal(res);
      } catch {
        return 0;
      }
    },
    staleTime: 5 * 60_000,
    refetchOnWindowFocus: false,
  });
};

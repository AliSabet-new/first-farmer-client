"use client";

import { useQuery } from "@tanstack/react-query";

import { API_URL } from "@/constants";
import { apiRequest } from "@/lib/api-request";

import type {
  MarketPriceHub,
  MarketPriceHubsApiResponse,
} from "@/features/prices/api/market-price.types";

export const useMarketPriceHubs = () => {
  return useQuery({
    queryKey: ["market-prices", "hubs"],
    queryFn: async () => {
      if (!API_URL) return [] as MarketPriceHub[];

      const response = await apiRequest<undefined, MarketPriceHubsApiResponse>(
        `${API_URL}/market-prices/hubs`,
        "GET",
      );

      return (response.data ?? []).map((hub) => ({
        id: hub.id,
        name: hub.name,
        slug: hub.slug,
        publishDeadline: hub.publishDeadline ?? null,
      }));
    },
    staleTime: 60_000,
  });
};

"use client";

import { useQuery } from "@tanstack/react-query";

import { API_URL } from "@/constants";
import { apiRequest } from "@/lib/api-request";

import { normalizeHubFeed } from "@/features/prices/api/market-price.utils";
import type {
  MarketPriceHubFeed,
  MarketPriceHubItemsApiResponse,
} from "@/features/prices/api/market-price.types";

type UseMarketPriceHubItemsOptions = {
  hubId: number | null;
  search?: string;
};

export const useMarketPriceHubItems = ({ hubId, search }: UseMarketPriceHubItemsOptions) => {
  return useQuery({
    queryKey: ["market-prices", "hub-items", hubId, search ?? ""],
    enabled: hubId != null && hubId > 0,
    queryFn: async () => {
      if (!API_URL || hubId == null) {
        return {
          hub: { id: hubId ?? 0, name: "", slug: "", publishDeadline: null },
          categories: [],
          items: [],
        } satisfies MarketPriceHubFeed;
      }

      const params = new URLSearchParams();
      if (search?.trim()) params.set("search", search.trim());

      const query = params.toString();
      const response = await apiRequest<undefined, MarketPriceHubItemsApiResponse>(
        `${API_URL}/market-prices/hubs/${hubId}/items${query ? `?${query}` : ""}`,
        "GET",
      );

      return normalizeHubFeed(response.data);
    },
    staleTime: 30_000,
  });
};

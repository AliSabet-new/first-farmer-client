"use client";

import { useQuery } from "@tanstack/react-query";

import { api } from "@/lib/api-client";

import type { BusinessKind } from "@/features/businesses/business-kind";
import type { ApiResponse } from "@/features/businesses/types";

export type SupplierFeedSuggestListing = {
  id: number;
  title: string;
  priceLabel?: string | null;
  imageUrl?: string | null;
  business: {
    id: number;
    slug: string;
    name: string;
  };
};

export type SupplierFeedSuggestSupplier = {
  id: number;
  slug: string;
  name: string;
  logoUrl?: string | null;
  cityName?: string | null;
  productsCount?: number;
};

export type SupplierFeedSuggestResponse = {
  listings: SupplierFeedSuggestListing[];
  suppliers: SupplierFeedSuggestSupplier[];
};

const suggestPath = (kind: BusinessKind) => {
  if (kind === "INPUTS") return "/inputs-suppliers/search-suggest";
  if (kind === "EQUIPMENT") return "/equipment-suppliers/search-suggest";
  return "/product-suppliers/search-suggest";
};

export const useSupplierFeedSuggest = (
  kind: BusinessKind,
  query: string,
  enabled: boolean,
) => {
  const q = query.trim();
  return useQuery({
    queryKey: ["supplier-feed-suggest", kind, q],
    enabled: enabled && q.length >= 2,
    queryFn: async () => {
      const response = await api.get<ApiResponse<SupplierFeedSuggestResponse>>(
        suggestPath(kind),
        { params: { q, limit: 4 } },
      );
      return (
        response.data ?? {
          listings: [],
          suppliers: [],
        }
      );
    },
    staleTime: 30_000,
  });
};

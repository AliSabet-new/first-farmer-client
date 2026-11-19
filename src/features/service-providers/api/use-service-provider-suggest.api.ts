"use client";

import { useQuery } from "@tanstack/react-query";

import { api } from "@/lib/api-client";

import type { ApiResponse } from "@/features/businesses/types";
import type { SearchCorrectionMeta } from "@/features/search/api/search-correction.types";

export type ServiceProviderSuggestOffering = {
  id: number;
  title: string;
  priceLabel?: string | null;
  metaLabel?: string | null;
  provider: {
    id: number;
    slug: string;
    name: string;
  };
};

export type ServiceProviderSuggestProvider = {
  id: number;
  slug: string;
  name: string;
  logoUrl?: string | null;
  cityName?: string | null;
};

export type ServiceProviderSuggestResponse = {
  offerings: ServiceProviderSuggestOffering[];
  providers: ServiceProviderSuggestProvider[];
  correction?: SearchCorrectionMeta;
};

export const useServiceProviderSuggest = (
  query: string,
  enabled: boolean,
  category = "GREENHOUSE",
  options?: { forceOriginal?: boolean },
) => {
  const q = query.trim();
  const forceOriginal = Boolean(options?.forceOriginal);
  return useQuery({
    queryKey: ["service-provider-suggest", category, q, forceOriginal],
    enabled: enabled && q.length >= 2,
    queryFn: async () => {
      const response = await api.get<ApiResponse<ServiceProviderSuggestResponse>>(
        "/service-providers/search-suggest",
        {
          params: {
            q,
            category,
            limit: 4,
            ...(forceOriginal ? { forceOriginal: "1" } : {}),
          },
        },
      );
      return (
        response.data ?? {
          offerings: [],
          providers: [],
        }
      );
    },
    staleTime: 30_000,
  });
};

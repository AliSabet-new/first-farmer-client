"use client";

import { useQuery } from "@tanstack/react-query";

import { api } from "@/lib/api-client";

import type { CatalogProduct, PaginatedResponse } from "@/features/businesses/types";

export const useCatalogProducts = () => {
  return useQuery({
    queryKey: ["catalog-products"],
    queryFn: async () => {
      const response = await api.get<PaginatedResponse<CatalogProduct>>("/catalog/products", {
        params: { page: 0, limit: 100 },
      });
      return response.data?.data ?? [];
    },
    staleTime: 10 * 60_000,
  });
};

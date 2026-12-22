"use client";

import { useQuery } from "@tanstack/react-query";

import { API_URL } from "@/constants";
import { apiRequest } from "@/lib/api-request";

import type { CategoryDomain } from "@/features/ads/api/use-classified-categories.api";

export type ProductCategoryNode = {
  id: number;
  parentId: number | null;
  domain: string;
  name: string;
  slug: string;
  icon: string | null;
  sortOrder: number;
  attributeFields?: unknown;
  children: ProductCategoryNode[];
};

type CategoryTreeApiResponse = {
  status: string;
  message: string;
  data: ProductCategoryNode[];
};

export const useProductCategories = (
  domain: CategoryDomain = "OWNER_PRODUCT",
  options?: { enabled?: boolean },
) => {
  return useQuery({
    queryKey: ["categories", domain, "tree"],
    enabled: options?.enabled ?? true,
    queryFn: async () => {
      if (!API_URL) return [] as ProductCategoryNode[];

      const response = await apiRequest<undefined, CategoryTreeApiResponse>(
        `${API_URL}/categories/tree?domain=${domain}`,
        "GET",
      );

      return response.data ?? [];
    },
    staleTime: 10 * 60_000,
    gcTime: Infinity,
  });
};

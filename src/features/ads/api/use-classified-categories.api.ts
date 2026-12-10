"use client";

import { useQuery } from "@tanstack/react-query";

import { API_URL } from "@/constants";
import { apiRequest } from "@/lib/api-request";

import type { CategoryOption } from "@/features/ads/api/classified-feed.types";

type CategoriesApiResponse = {
  status: string;
  message: string;
  data: CategoryOption[];
};

export type CategoryDomain = "CLASSIFIED" | "OWNER_PRODUCT" | "ARTICLE" | "EVENT";

export const useClassifiedCategories = (domain: CategoryDomain = "CLASSIFIED") => {
  return useQuery({
    queryKey: ["categories", domain, "root"],
    queryFn: async () => {
      if (!API_URL) return [] as CategoryOption[];

      const response = await apiRequest<undefined, CategoriesApiResponse>(
        `${API_URL}/categories?domain=${domain}&root=true`,
        "GET",
      );

      return Array.isArray(response.data) ? response.data : [];
    },
    staleTime: 5 * 60_000,
  });
};

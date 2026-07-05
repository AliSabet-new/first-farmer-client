"use client";

import { useQuery } from "@tanstack/react-query";

import { API_URL } from "@/constants";
import { apiRequest } from "@/lib/api-request";

import { normalizeBlogPostItem } from "@/features/blog/api/blog.utils";
import type { BlogSpotlightApiResponse } from "@/features/blog/api/blog.types";

export const useBlogSpotlight = () => {
  const query = useQuery({
    queryKey: ["blog", "spotlight"],
    queryFn: async () => {
      if (!API_URL) return null;

      const response = await apiRequest<undefined, BlogSpotlightApiResponse>(
        `${API_URL}/blog/spotlight`,
        "GET",
      );

      const item = response.data;
      return item ? normalizeBlogPostItem(item) : null;
    },
    staleTime: 60_000,
  });

  return {
    spotlight: query.data ?? null,
    isLoading: query.isLoading,
  };
};

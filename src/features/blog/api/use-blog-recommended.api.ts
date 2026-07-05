"use client";

import { useQuery } from "@tanstack/react-query";

import { API_URL } from "@/constants";
import { apiRequest } from "@/lib/api-request";

import { normalizeBlogPostItem } from "@/features/blog/api/blog.utils";
import type { BlogRecommendedApiResponse } from "@/features/blog/api/blog.types";

export const useBlogRecommended = (excludeId?: number | null, limit = 6) => {
  const query = useQuery({
    queryKey: ["blog", "recommended", excludeId ?? "none", limit],
    queryFn: async () => {
      if (!API_URL) return [];

      const params = new URLSearchParams();
      params.set("limit", String(limit));
      if (excludeId) params.set("excludeId", String(excludeId));

      const response = await apiRequest<undefined, BlogRecommendedApiResponse>(
        `${API_URL}/blog/recommended?${params.toString()}`,
        "GET",
      );

      return (response.data ?? []).map(normalizeBlogPostItem);
    },
    staleTime: 60_000,
  });

  return {
    items: query.data ?? [],
    isLoading: query.isLoading,
  };
};

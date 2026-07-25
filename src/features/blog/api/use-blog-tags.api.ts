"use client";

import { useQuery } from "@tanstack/react-query";

import { API_URL } from "@/constants";
import { apiRequest } from "@/lib/api-request";

import type { BlogTagsApiResponse } from "@/features/blog/api/blog.types";
import { normalizeBlogTagItem } from "@/features/blog/api/blog.utils";

export const useBlogTags = () => {
  return useQuery({
    queryKey: ["blog", "tags"],
    queryFn: async () => {
      if (!API_URL) return [];

      const response = await apiRequest<undefined, BlogTagsApiResponse>(`${API_URL}/blog/tags`, "GET");

      return (response.data ?? []).map(normalizeBlogTagItem);
    },
    staleTime: 5 * 60_000,
  });
};

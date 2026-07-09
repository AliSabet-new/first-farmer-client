"use client";

import { useQuery } from "@tanstack/react-query";

import { API_URL } from "@/constants";
import { apiRequest } from "@/lib/api-request";

import type { BlogTagsApiResponse } from "@/features/blog/api/blog.types";

/** @deprecated Use useBlogTags */
export const useBlogCategories = () => {
  return useQuery({
    queryKey: ["blog", "tags"],
    queryFn: async () => {
      if (!API_URL) return [];

      const response = await apiRequest<undefined, BlogTagsApiResponse>(`${API_URL}/blog/tags`, "GET");

      return (response.data ?? []).map((tag) => ({
        id: tag.id,
        parentId: null,
        domain: "CONTENT",
        name: tag.name,
        slug: tag.slug,
        icon: null,
        sortOrder: 0,
      }));
    },
    staleTime: 5 * 60_000,
  });
};

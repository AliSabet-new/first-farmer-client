"use client";

import { useQuery } from "@tanstack/react-query";

import { API_URL } from "@/constants";
import { apiRequest } from "@/lib/api-request";

import { normalizeBlogDetailItem } from "@/features/blog/api/blog.utils";
import type { BlogPostApiResponse } from "@/features/blog/api/blog.types";

export const useBlogPostDetail = (postId: number) => {
  const query = useQuery({
    queryKey: ["blog", "post", postId],
    enabled: postId > 0,
    queryFn: async () => {
      if (!API_URL) return null;

      const response = await apiRequest<undefined, BlogPostApiResponse>(
        `${API_URL}/blog/posts/${postId}`,
        "GET",
      );

      if (!response.data) return null;

      return normalizeBlogDetailItem(response.data);
    },
    staleTime: 60_000,
    gcTime: Infinity,
  });

  return {
    post: query.data ?? null,
    isLoading: query.isLoading,
    isError: query.isError,
  };
};

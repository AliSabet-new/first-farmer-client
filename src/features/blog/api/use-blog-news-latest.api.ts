"use client";

import { useQuery } from "@tanstack/react-query";

import { API_URL } from "@/constants";
import { apiRequest } from "@/lib/api-request";

import {
  buildBlogFeedQuery,
  normalizeBlogPostItem,
} from "@/features/blog/api/blog.utils";
import type { BlogFeedApiResponse, BlogPostItem } from "@/features/blog/api/blog.types";

const fetchNewsLatest = async (tagSlug: string, limit: number): Promise<BlogPostItem[]> => {
  if (!API_URL || !tagSlug.trim()) return [];

  const queryString = buildBlogFeedQuery(0, limit, { tag: tagSlug });
  const response = await apiRequest<undefined, BlogFeedApiResponse>(
    `${API_URL}/blog/posts?${queryString}`,
    "GET",
  );

  return (response.data?.data ?? []).map(normalizeBlogPostItem);
};

export const useBlogNewsLatest = (
  tagSlug: string | null | undefined,
  limit = 6,
  options: { enabled?: boolean } = {},
) => {
  const enabled = (options.enabled ?? true) && Boolean(tagSlug?.trim());

  const query = useQuery({
    queryKey: ["blog", "news-latest", tagSlug, limit] as const,
    enabled,
    queryFn: async () => {
      if (!tagSlug?.trim()) return [] as BlogPostItem[];
      return fetchNewsLatest(tagSlug, limit);
    },
    staleTime: 60_000,
  });

  return {
    items: query.data ?? [],
    isLoading: enabled && query.isLoading,
  };
};

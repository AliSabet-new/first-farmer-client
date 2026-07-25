"use client";

import { useInfiniteQuery } from "@tanstack/react-query";

import { API_URL } from "@/constants";
import { apiRequest } from "@/lib/api-request";

import {
  buildBlogFeedQuery,
  normalizeBlogPostItem,
} from "@/features/blog/api/blog.utils";
import type {
  BlogFeedApiResponse,
  BlogFeedFilters,
  BlogPostItem,
} from "@/features/blog/api/blog.types";

const FEED_LIMIT = 20;

export const blogFeedQueryKey = (filters: BlogFeedFilters) =>
  [
    "blog",
    "feed",
    filters.search ?? "",
    filters.tag ?? "all",
    filters.excludeId ?? "none",
  ] as const;

export const useBlogFeed = (
  filters: BlogFeedFilters = {},
  options: { enabled?: boolean } = {},
) => {
  const enabled = options.enabled ?? true;
  const query = useInfiniteQuery({
    queryKey: blogFeedQueryKey(filters),
    enabled,
    queryFn: async ({ pageParam = 0 }) => {
      if (!API_URL) {
        return { items: [] as BlogPostItem[], hasNextPage: false };
      }

      const queryString = buildBlogFeedQuery(pageParam, FEED_LIMIT, filters);
      const response = await apiRequest<undefined, BlogFeedApiResponse>(
        `${API_URL}/blog/posts?${queryString}`,
        "GET",
      );

      const items = (response.data?.data ?? []).map(normalizeBlogPostItem);

      return {
        items,
        hasNextPage: response.data?.pagination?.hasNextPage ?? false,
      };
    },
    initialPageParam: 0,
    getNextPageParam: (lastPage, _pages, lastPageParam) =>
      lastPage.hasNextPage ? lastPageParam + 1 : undefined,
    staleTime: 60_000,
    gcTime: 5 * 60_000,
    refetchOnMount: false,
    refetchOnWindowFocus: false,
  });

  const items = query.data?.pages.flatMap((page) => page.items) ?? [];

  return {
    ...query,
    items,
    isInitialLoading: enabled && query.isLoading && !query.data,
    isEmpty: enabled && !query.isLoading && items.length === 0,
    canLoadMore: Boolean(enabled && query.hasNextPage && !query.isFetchingNextPage),
  };
};

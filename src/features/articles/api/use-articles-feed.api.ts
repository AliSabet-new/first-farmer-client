"use client";

import { useInfiniteQuery } from "@tanstack/react-query";

import { API_URL } from "@/constants";
import { apiRequest } from "@/lib/api-request";

import {
  buildArticlesFeedQuery,
  normalizeArticleFeedItem,
} from "@/features/articles/api/article.utils";
import type {
  ArticleFeedApiResponse,
  ArticleFeedFilters,
  ArticleFeedItem,
} from "@/features/articles/api/article.types";

const FEED_LIMIT = 20;

export const articlesFeedQueryKey = (filters: ArticleFeedFilters) =>
  ["articles", "feed", filters.search ?? "", filters.kind ?? "all", filters.tag ?? "all"] as const;

export const useArticlesFeed = (
  filters: ArticleFeedFilters = {},
  options: { enabled?: boolean } = {},
) => {
  const enabled = options.enabled ?? true;
  const query = useInfiniteQuery({
    queryKey: articlesFeedQueryKey(filters),
    enabled,
    queryFn: async ({ pageParam = 0 }) => {
      if (!API_URL) {
        return { items: [] as ArticleFeedItem[], hasNextPage: false };
      }

      const queryString = buildArticlesFeedQuery(pageParam, FEED_LIMIT, filters);
      const response = await apiRequest<undefined, ArticleFeedApiResponse>(
        `${API_URL}/articles?${queryString}`,
        "GET",
      );

      const items = (response.data?.data ?? []).map(normalizeArticleFeedItem);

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

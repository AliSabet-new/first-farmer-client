"use client";

import { useInfiniteQuery } from "@tanstack/react-query";

import { API_URL } from "@/constants";
import { apiRequest } from "@/lib/api-request";

import {
  buildClassifiedFeedQuery,
  filterByPriceRange,
  normalizeClassifiedFeedItem,
} from "@/features/ads/api/classified-feed.utils";
import type {
  ClassifiedFeedApiResponse,
  ClassifiedFeedFilters,
  ClassifiedFeedItem,
} from "@/features/ads/api/classified-feed.types";

const FEED_LIMIT = 20;

export const useClassifiedFeed = (filters: ClassifiedFeedFilters) => {
  const hasClientPriceFilter = filters.priceMin != null || filters.priceMax != null;

  const query = useInfiniteQuery({
    queryKey: ["classified-feed", filters],
    queryFn: async ({ pageParam = 0 }) => {
      if (!API_URL) {
        return { items: [] as ClassifiedFeedItem[], hasNextPage: false };
      }

      const queryString = buildClassifiedFeedQuery(filters, pageParam, FEED_LIMIT);
      const response = await apiRequest<undefined, ClassifiedFeedApiResponse>(
        `${API_URL}/classified-listings?${queryString}`,
        "GET",
      );

      const items = (response.data?.data ?? [])
        .map(normalizeClassifiedFeedItem)
        .filter((item): item is ClassifiedFeedItem => item != null);

      return {
        items,
        hasNextPage: response.data?.pagination?.hasNextPage ?? false,
      };
    },
    initialPageParam: 0,
    getNextPageParam: (lastPage, _pages, lastPageParam) =>
      lastPage.hasNextPage && !hasClientPriceFilter ? lastPageParam + 1 : undefined,
    staleTime: 60_000,
    gcTime: 5 * 60_000,
    refetchOnMount: false,
    refetchOnWindowFocus: false,
  });

  const flatItems = query.data?.pages.flatMap((page) => page.items) ?? [];
  const items = filterByPriceRange(flatItems, filters.priceMin, filters.priceMax);
  const currentPage = query.data?.pages.length ?? 0;

  return {
    ...query,
    items,
    currentPage,
    hasNextPage: Boolean(query.hasNextPage),
    isFetching: query.isFetching,
    isRefetching: query.isFetching && !query.isFetchingNextPage,
    isInitialLoading: query.isLoading && !query.data,
    isEmpty: !query.isLoading && items.length === 0,
    canLoadMore: Boolean(query.hasNextPage && !hasClientPriceFilter && !query.isFetchingNextPage),
  };
};

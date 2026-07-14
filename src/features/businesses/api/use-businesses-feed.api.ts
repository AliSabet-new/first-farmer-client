"use client";

import { useInfiniteQuery } from "@tanstack/react-query";

import { api } from "@/lib/api-client";

import type { BusinessProfile, PaginatedResponse } from "@/features/businesses/types";

const FEED_LIMIT = 20;

export type BusinessesFeedFilters = {
  search?: string;
  provinceId?: number | null;
  cityId?: number | null;
};

export const useBusinessesFeed = (filters: BusinessesFeedFilters = {}) => {
  const query = useInfiniteQuery({
    queryKey: ["businesses-feed", filters],
    queryFn: async ({ pageParam = 0 }) => {
      const response = await api.get<PaginatedResponse<BusinessProfile>>("/businesses", {
        params: {
          page: pageParam,
          limit: FEED_LIMIT,
          search: filters.search || undefined,
          provinceId: filters.provinceId || undefined,
          cityId: filters.cityId || undefined,
        },
      });

      const items = response.data?.data ?? [];
      const hasNextPage = response.data?.pagination?.hasNextPage ?? false;

      return { items, hasNextPage };
    },
    initialPageParam: 0,
    getNextPageParam: (lastPage, _pages, lastPageParam) =>
      lastPage.hasNextPage ? lastPageParam + 1 : undefined,
    staleTime: 60_000,
  });

  const items = query.data?.pages.flatMap((page) => page.items) ?? [];

  return {
    ...query,
    items,
    isInitialLoading: query.isLoading && !query.data,
    isEmpty: !query.isLoading && items.length === 0,
    canLoadMore: Boolean(query.hasNextPage && !query.isFetchingNextPage),
  };
};

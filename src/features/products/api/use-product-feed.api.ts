"use client";

import { useInfiniteQuery } from "@tanstack/react-query";

import { API_URL } from "@/constants";
import { apiRequest } from "@/lib/api-request";

import {
  buildProductFeedQuery,
  filterProductsByPriceRange,
  normalizeProductFeedItem,
} from "@/features/products/api/product-feed.utils";
import type {
  ProductFeedApiResponse,
  ProductFeedFilters,
  ProductFeedItem,
} from "@/features/products/api/product-feed.types";

const FEED_LIMIT = 20;

export const useProductFeed = (filters: ProductFeedFilters) => {
  const hasClientPriceFilter = filters.priceMin != null || filters.priceMax != null;

  const query = useInfiniteQuery({
    queryKey: ["product-feed", filters],
    queryFn: async ({ pageParam = 0 }) => {
      if (!API_URL) {
        return { items: [] as ProductFeedItem[], hasNextPage: false };
      }

      const queryString = buildProductFeedQuery(filters, pageParam, FEED_LIMIT);
      const response = await apiRequest<undefined, ProductFeedApiResponse>(
        `${API_URL}/owner-products?${queryString}`,
        "GET",
      );

      const items = (response.data?.data ?? [])
        .map(normalizeProductFeedItem)
        .filter((item): item is ProductFeedItem => item != null);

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
  const items = filterProductsByPriceRange(flatItems, filters.priceMin, filters.priceMax);
  const currentPage = query.data?.pages.length ?? 0;

  return {
    ...query,
    items,
    currentPage,
    hasNextPage: Boolean(query.hasNextPage),
    isInitialLoading: query.isLoading && !query.data,
    isEmpty: !query.isLoading && items.length === 0,
    canLoadMore: Boolean(query.hasNextPage && !hasClientPriceFilter && !query.isFetchingNextPage),
  };
};

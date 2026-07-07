"use client";

import { useInfiniteQuery } from "@tanstack/react-query";

import { api } from "@/lib/api-client";

import type { MyListingsApiResponse } from "@/features/profile/listings/profile-listings.types";
import { normalizeMyListingItem } from "@/features/profile/listings/profile-listings.utils";

const PAGE_LIMIT = 20;

const fetchMyProductsPage = async (page: number) => {
  const response = await api.get<MyListingsApiResponse>("/owner-products/mine", {
    params: { page, limit: PAGE_LIMIT },
  });

  const items = (response.data?.data ?? []).map((item) => normalizeMyListingItem(item, "products"));

  return {
    items,
    hasNextPage: response.data?.pagination?.hasNextPage ?? false,
  };
};

export const useMyProducts = () => {
  const query = useInfiniteQuery({
    queryKey: ["profile", "my-products"],
    queryFn: ({ pageParam = 0 }) => fetchMyProductsPage(pageParam),
    initialPageParam: 0,
    getNextPageParam: (lastPage, _pages, lastPageParam) =>
      lastPage.hasNextPage ? lastPageParam + 1 : undefined,
    staleTime: 30_000,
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

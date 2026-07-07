"use client";

import { useInfiniteQuery } from "@tanstack/react-query";

import { api } from "@/lib/api-client";

import type { MyListingsApiResponse } from "@/features/profile/listings/profile-listings.types";
import { normalizeMyListingItem } from "@/features/profile/listings/profile-listings.utils";

const PAGE_LIMIT = 20;

const fetchMyAdsPage = async (page: number) => {
  const response = await api.get<MyListingsApiResponse>("/classified-listings/mine", {
    params: { page, limit: PAGE_LIMIT },
  });

  const items = (response.data?.data ?? []).map((item) => normalizeMyListingItem(item, "ads"));

  return {
    items,
    hasNextPage: response.data?.pagination?.hasNextPage ?? false,
  };
};

export const useMyAds = () => {
  const query = useInfiniteQuery({
    queryKey: ["profile", "my-ads"],
    queryFn: ({ pageParam = 0 }) => fetchMyAdsPage(pageParam),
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

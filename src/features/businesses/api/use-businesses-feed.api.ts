"use client";

import { useInfiniteQuery } from "@tanstack/react-query";

import { api } from "@/lib/api-client";

import type { BusinessProfile, PaginatedResponse } from "@/features/businesses/types";
import type { SupplierRole } from "@/features/suppliers/apply/supplier-apply.constants";

const FEED_LIMIT = 20;

export type SupplierFeedSort = "default" | "newest" | "rating" | "products" | "experience";

export type BusinessesFeedFilters = {
  search?: string;
  provinceId?: number | null;
  cityId?: number | null;
  supplierRole?: SupplierRole | "ALL";
  verified?: boolean;
  hasProducts?: boolean;
  sort?: SupplierFeedSort;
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
          supplierRole:
            filters.supplierRole && filters.supplierRole !== "ALL"
              ? filters.supplierRole
              : undefined,
          verified: filters.verified || undefined,
          hasProducts: filters.hasProducts || undefined,
          sort: filters.sort && filters.sort !== "default" ? filters.sort : undefined,
        },
      });

      const items = response.data?.data ?? [];
      const pagination = response.data?.pagination;
      const hasNextPage = pagination?.hasNextPage ?? false;
      const total = pagination?.total ?? items.length;

      return { items, hasNextPage, total };
    },
    initialPageParam: 0,
    getNextPageParam: (lastPage, _pages, lastPageParam) =>
      lastPage.hasNextPage ? lastPageParam + 1 : undefined,
    staleTime: 60_000,
  });

  const items = query.data?.pages.flatMap((page) => page.items) ?? [];
  const total = query.data?.pages[0]?.total ?? items.length;

  return {
    ...query,
    items,
    total,
    isInitialLoading: query.isLoading && !query.data,
    isEmpty: !query.isLoading && items.length === 0,
    canLoadMore: Boolean(query.hasNextPage && !query.isFetchingNextPage),
  };
};

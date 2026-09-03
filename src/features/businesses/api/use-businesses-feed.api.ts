"use client";

import { useInfiniteQuery } from "@tanstack/react-query";

import { api } from "@/lib/api-client";

import type { BusinessKind } from "@/features/businesses/business-kind";
import type {
  BusinessProfile,
  PaginatedResponse,
} from "@/features/businesses/types";

const FEED_LIMIT = 20;

export type SupplierFeedSort =
  | "default"
  | "newest"
  | "rating"
  | "products"
  | "experience";

export type BusinessesFeedFilters = {
  search?: string;
  provinceId?: number | null;
  cityId?: number | null;
  role?: string | null;
  verifiedOnly?: boolean;
  hasProductsOnly?: boolean;
  sort?: SupplierFeedSort;
};

const feedPath = (kind: BusinessKind) => {
  if (kind === "INPUTS") return "/inputs-suppliers";
  if (kind === "EQUIPMENT") return "/equipment-suppliers";
  return "/product-suppliers";
};

export const useBusinessesFeed = (
  filters: BusinessesFeedFilters = {},
  kind: BusinessKind = "PRODUCT",
) => {
  const query = useInfiniteQuery({
    queryKey: ["businesses-feed", kind, filters],
    queryFn: async ({ pageParam = 0 }) => {
      const response = await api.get<PaginatedResponse<BusinessProfile>>(
        feedPath(kind),
        {
          params: {
            page: pageParam,
            limit: FEED_LIMIT,
            search: filters.search || undefined,
            provinceId: filters.provinceId || undefined,
            cityId: filters.cityId || undefined,
            role:
              filters.role && filters.role !== "ALL" ? filters.role : undefined,
            verifiedOnly: filters.verifiedOnly ? true : undefined,
            hasProductsOnly: filters.hasProductsOnly ? true : undefined,
            sort:
              filters.sort && filters.sort !== "default"
                ? filters.sort
                : undefined,
          },
        },
      );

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

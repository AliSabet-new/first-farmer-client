"use client";

import { useInfiniteQuery } from "@tanstack/react-query";

import { api } from "@/lib/api-client";

import { normalizeProductFeedItem } from "@/features/products/api/product-feed.utils";
import { normalizeClassifiedFeedItem } from "@/features/ads/api/classified-feed.utils";
import { normalizeArticleFeedItem } from "@/features/articles/api/article.utils";
import type { ProductFeedApiResponse, ProductFeedItem } from "@/features/products/api/product-feed.types";
import type { ClassifiedFeedApiResponse, ClassifiedFeedItem } from "@/features/ads/api/classified-feed.types";
import type {
  ArticleFeedApiResponse,
  ArticleFeedItem,
} from "@/features/articles/api/article.types";

const PAGE_LIMIT = 20;

type SaveEntityType = "OWNER_PRODUCT" | "CLASSIFIED" | "ARTICLE";

type SavedMineResponse = {
  status: string;
  message: string;
  data: {
    data: Array<{ id: number; entityId: number; createdAt: string }>;
    pagination: { hasNextPage: boolean };
  };
};

const fetchSavedIds = async (entityType: SaveEntityType, page: number) => {
  const response = await api.get<SavedMineResponse>("/saves/mine", {
    params: { entityType, page, limit: PAGE_LIMIT },
  });

  return {
    ids: (response.data?.data ?? []).map((row) => row.entityId),
    hasNextPage: response.data?.pagination?.hasNextPage ?? false,
  };
};

const orderByIds = <T extends { id: number }>(items: T[], orderedIds: number[]) => {
  const byId = new Map(items.map((item) => [item.id, item]));
  return orderedIds.map((id) => byId.get(id)).filter((item): item is T => item != null);
};

export const useSavedProducts = () => {
  const query = useInfiniteQuery({
    queryKey: ["profile", "bookmarks", "products"],
    queryFn: async ({ pageParam = 0 }) => {
      const { ids, hasNextPage } = await fetchSavedIds("OWNER_PRODUCT", pageParam);
      if (ids.length === 0) return { items: [] as ProductFeedItem[], hasNextPage };

      const response = await api.get<ProductFeedApiResponse>("/owner-products", {
        params: { ids: ids.join(","), limit: ids.length, sort: "newest" },
      });

      const items = orderByIds(
        (response.data?.data ?? [])
          .map(normalizeProductFeedItem)
          .filter((item): item is ProductFeedItem => item != null),
        ids,
      );

      return { items, hasNextPage };
    },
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

export const useSavedAds = () => {
  const query = useInfiniteQuery({
    queryKey: ["profile", "bookmarks", "ads"],
    queryFn: async ({ pageParam = 0 }) => {
      const { ids, hasNextPage } = await fetchSavedIds("CLASSIFIED", pageParam);
      if (ids.length === 0) return { items: [] as ClassifiedFeedItem[], hasNextPage };

      const response = await api.get<ClassifiedFeedApiResponse>("/classified-listings", {
        params: { ids: ids.join(","), limit: ids.length, sort: "newest" },
      });

      const items = orderByIds(
        (response.data?.data ?? [])
          .map(normalizeClassifiedFeedItem)
          .filter((item): item is ClassifiedFeedItem => item != null),
        ids,
      );

      return { items, hasNextPage };
    },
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

export const useSavedArticles = () => {
  const query = useInfiniteQuery({
    queryKey: ["profile", "bookmarks", "articles"],
    queryFn: async ({ pageParam = 0 }) => {
      const { ids, hasNextPage } = await fetchSavedIds("ARTICLE", pageParam);
      if (ids.length === 0) return { items: [] as ArticleFeedItem[], hasNextPage };

      const response = await api.get<ArticleFeedApiResponse>("/articles", {
        params: { ids: ids.join(","), limit: ids.length, sort: "newest" },
      });

      const items = orderByIds(
        (response.data?.data ?? []).map(normalizeArticleFeedItem),
        ids,
      );

      return { items, hasNextPage };
    },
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

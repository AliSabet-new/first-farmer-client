"use client";

import { useInfiniteQuery } from "@tanstack/react-query";

import { api } from "@/lib/api-client";

import type { FeedVideoItem, VideosFeedResponse } from "@/features/video/api/video.types";

const FEED_LIMIT = 10;

export type VideosFeedFilters = {
  tags?: string[];
};

export const videosFeedQueryKey = (filters: VideosFeedFilters = {}) =>
  ["videos", "feed", filters.tags?.join(",") ?? "all"] as const;

export const useVideosFeed = (filters: VideosFeedFilters = {}) => {
  const tagParam = filters.tags?.length ? filters.tags.join(",") : undefined;

  const query = useInfiniteQuery({
    queryKey: videosFeedQueryKey(filters),
    queryFn: async ({ pageParam = 0 }) => {
      const res = await api.get<VideosFeedResponse>("/videos/feed", {
        params: {
          page: pageParam,
          limit: FEED_LIMIT,
          ...(tagParam ? { tags: tagParam } : {}),
        },
      });

      if (res.status !== "success" || !res.data) {
        return { items: [] as FeedVideoItem[], hasNextPage: false };
      }

      return {
        items: res.data.data,
        hasNextPage: res.data.pagination.hasNextPage,
      };
    },
    initialPageParam: 0,
    getNextPageParam: (lastPage, _pages, lastPageParam) =>
      lastPage.hasNextPage ? lastPageParam + 1 : undefined,
    staleTime: 60_000,
    refetchOnWindowFocus: false,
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

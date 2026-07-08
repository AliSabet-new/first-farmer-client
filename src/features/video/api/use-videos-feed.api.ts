"use client";

import { useInfiniteQuery } from "@tanstack/react-query";

import { api } from "@/lib/api-client";

import type { FeedVideoItem, VideosFeedResponse } from "@/features/video/api/video.types";

const FEED_LIMIT = 10;

export const videosFeedQueryKey = ["videos", "feed"] as const;

export const useVideosFeed = () => {
  const query = useInfiniteQuery({
    queryKey: videosFeedQueryKey,
    queryFn: async ({ pageParam = 0 }) => {
      const res = await api.get<VideosFeedResponse>("/videos/feed", {
        params: { page: pageParam, limit: FEED_LIMIT },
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

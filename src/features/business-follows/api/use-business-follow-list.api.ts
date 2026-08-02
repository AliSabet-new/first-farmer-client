"use client";

import { useInfiniteQuery } from "@tanstack/react-query";

import {
  listBusinessFollowers,
  listFollowingBusinesses,
} from "@/features/business-follows/api/business-follows.api";

export const useFollowingBusinessesList = (options?: {
  userId?: number;
  enabled?: boolean;
}) => {
  const userId = options?.userId;

  return useInfiniteQuery({
    queryKey: ["business-follows", "following", userId ?? "me"],
    queryFn: async ({ pageParam }) => {
      const response = await listFollowingBusinesses({
        page: pageParam,
        limit: 20,
        userId,
      });
      return response.data;
    },
    initialPageParam: 0,
    getNextPageParam: (last) =>
      last.pagination.hasNextPage ? last.pagination.page + 1 : undefined,
    enabled: options?.enabled !== false,
  });
};

export const useBusinessFollowersList = (
  businessId: number,
  options?: { enabled?: boolean },
) =>
  useInfiniteQuery({
    queryKey: ["business-follows", "followers", businessId],
    queryFn: async ({ pageParam }) => {
      const response = await listBusinessFollowers({
        businessId,
        page: pageParam,
        limit: 20,
      });
      return response.data;
    },
    initialPageParam: 0,
    getNextPageParam: (last) =>
      last.pagination.hasNextPage ? last.pagination.page + 1 : undefined,
    enabled: (options?.enabled !== false) && businessId > 0,
  });

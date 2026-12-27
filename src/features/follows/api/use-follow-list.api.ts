"use client";

import { useInfiniteQuery, useQuery } from "@tanstack/react-query";

import {
  getPublicUserProfile,
  listFollowers,
  listFollowing,
} from "@/features/follows/api/follows.api";

export const usePublicUserProfile = (userId: number) =>
  useQuery({
    queryKey: ["users", "public", userId],
    queryFn: async () => {
      const response = await getPublicUserProfile(userId);
      return response.data;
    },
    enabled: userId > 0,
    staleTime: 30_000,
    gcTime: Infinity,
  });

export const useFollowList = (
  kind: "followers" | "following",
  options?: { userId?: number; enabled?: boolean },
) => {
  const userId = options?.userId;

  return useInfiniteQuery({
    queryKey: ["follows", kind, userId ?? "me"],
    queryFn: async ({ pageParam }) => {
      const response =
        kind === "followers"
          ? await listFollowers({ page: pageParam, limit: 20, userId })
          : await listFollowing({ page: pageParam, limit: 20, userId });
      return response.data;
    },
    initialPageParam: 0,
    getNextPageParam: (last) =>
      last.pagination.hasNextPage ? last.pagination.page + 1 : undefined,
    enabled: options?.enabled !== false,
  });
};

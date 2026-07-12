import { api } from "@/lib/api-client";

import type {
  FollowCheckApiResponse,
  FollowListApiResponse,
  FollowToggleApiResponse,
  PublicUserProfileApiResponse,
} from "@/features/follows/api/follows.types";

export const followUser = (followingId: number) =>
  api.post<FollowToggleApiResponse, { followingId: number }>("/follows", {
    body: { followingId },
  });

export const unfollowUser = (followingId: number) =>
  api.delete<FollowToggleApiResponse, { followingId: number }>("/follows", {
    body: { followingId },
  });

export const checkFollowing = (userIds: number[]) =>
  api.get<FollowCheckApiResponse>("/follows/check", {
    params: { userIds: userIds.join(",") },
  });

export const listFollowing = (params?: { page?: number; limit?: number; userId?: number }) =>
  api.get<FollowListApiResponse>("/follows/following", { params });

export const listFollowers = (params?: { page?: number; limit?: number; userId?: number }) =>
  api.get<FollowListApiResponse>("/follows/followers", { params });

export const getPublicUserProfile = (userId: number) =>
  api.get<PublicUserProfileApiResponse>(`/users/${userId}/public`);

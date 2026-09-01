import { api } from "@/lib/api-client";

import type {
  BusinessFollowListApiResponse,
  BusinessFollowToggleApiResponse,
  BusinessFollowingListApiResponse,
} from "@/features/business-follows/api/business-follows.types";

export const followBusiness = (businessId: number) =>
  api.post<BusinessFollowToggleApiResponse, { businessId: number }>("/business-follows", {
    body: { businessId },
  });

export const unfollowBusiness = (businessId: number) =>
  api.delete<BusinessFollowToggleApiResponse, { businessId: number }>("/business-follows", {
    body: { businessId },
  });

export const listFollowingBusinesses = (params?: {
  page?: number;
  limit?: number;
  userId?: number;
}) => api.get<BusinessFollowingListApiResponse>("/business-follows/following", { params });

export const listBusinessFollowers = (params: {
  businessId: number;
  page?: number;
  limit?: number;
}) => api.get<BusinessFollowListApiResponse>("/business-follows/followers", { params });

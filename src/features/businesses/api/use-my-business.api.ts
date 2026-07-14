"use client";

import { useQuery } from "@tanstack/react-query";

import { api } from "@/lib/api-client";

import type { ApiResponse, BusinessProfile, MyBusinessesResponse } from "@/features/businesses/types";

export const businessKeys = {
  all: ["business"] as const,
  mine: () => [...businessKeys.all, "mine"] as const,
  mineDetail: (id: number) => [...businessKeys.all, "mine", id] as const,
};

export const useMyBusinesses = (enabled = true) => {
  return useQuery({
    queryKey: businessKeys.mine(),
    enabled,
    queryFn: async () => {
      const response = await api.get<ApiResponse<MyBusinessesResponse>>("/businesses/me");
      return response.data?.businesses ?? [];
    },
    staleTime: 30_000,
    retry: false,
  });
};

/** @deprecated Use useMyBusinesses — returns first business for legacy callers */
export const useMyBusiness = (enabled = true) => {
  const query = useMyBusinesses(enabled);
  return {
    ...query,
    data: query.data?.[0] ?? null,
  };
};

export const useMyBusinessById = (id: number, enabled = true) => {
  return useQuery({
    queryKey: businessKeys.mineDetail(id),
    enabled: enabled && id > 0,
    queryFn: async () => {
      const response = await api.get<ApiResponse<BusinessProfile>>(`/businesses/me/${id}`);
      return response.data ?? null;
    },
    staleTime: 30_000,
    retry: false,
  });
};

"use client";

import { useQuery } from "@tanstack/react-query";

import { api } from "@/lib/api-client";

import type { ApiResponse, BusinessProfile, MyBusinessHub } from "@/features/businesses/types";

export const businessKeys = {
  all: ["business"] as const,
  mine: () => [...businessKeys.all, "mine"] as const,
  mineDetail: (id: number) => [...businessKeys.all, "mine", id] as const,
};

export const useMyBusinessHub = (enabled = true) => {
  return useQuery({
    queryKey: businessKeys.mine(),
    enabled,
    queryFn: async () => {
      const response = await api.get<ApiResponse<MyBusinessHub>>("/me/business");
      return (
        response.data ?? {
          business: null,
          product: null,
          inputs: null,
          equipment: null,
          service: null,
        }
      );
    },
    staleTime: 30_000,
    retry: false,
  });
};

/** Parent company only — empty until the first kind is approved. */
export const useMyBusinesses = (enabled = true) => {
  const query = useMyBusinessHub(enabled);
  const business = query.data?.business ?? null;
  return {
    ...query,
    data: business ? [business] : [],
  };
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
  const query = useMyBusinessHub(enabled && id > 0);
  const business = query.data?.business ?? null;
  return {
    ...query,
    data: business && business.id === id ? business : null,
  };
};

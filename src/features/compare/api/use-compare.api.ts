"use client";

import { useQuery } from "@tanstack/react-query";

import { api } from "@/lib/api-client";

import type {
  CommoditySearchHit,
  CompareHandoffInsights,
  CompareHome,
  CompareMarketplacePulse,
  CompareOverview,
  CompareResolve,
  MarketplacePrimaryGroup,
  TrackedItemHistory,
} from "@/features/compare/api/compare.types";

type ApiEnvelope<T> = { status: string; message?: string; data: T };

export const compareHomeQueryKey = ["compare", "home"] as const;

export const useCompareHome = () =>
  useQuery({
    queryKey: compareHomeQueryKey,
    queryFn: async () => {
      const response = await api.get<ApiEnvelope<CompareHome>>("/compare/home");
      return response.data;
    },
    staleTime: 60_000,
  });

export const useCompareOverview = (params: {
  trackedItemId?: number;
  commodityId?: number;
  q?: string;
  cityId?: number;
  enabled?: boolean;
}) =>
  useQuery({
    queryKey: ["compare", "overview", params],
    enabled:
      params.enabled !== false &&
      Boolean(params.trackedItemId || params.commodityId || params.q),
    queryFn: async () => {
      const search = new URLSearchParams();
      if (params.trackedItemId) search.set("trackedItemId", String(params.trackedItemId));
      if (params.commodityId) search.set("commodityId", String(params.commodityId));
      if (params.q) search.set("q", params.q);
      if (params.cityId) search.set("cityId", String(params.cityId));
      const response = await api.get<ApiEnvelope<CompareOverview>>(
        `/compare/overview?${search.toString()}`,
      );
      return response.data;
    },
    staleTime: 45_000,
  });

export const useTrackedItemHistory = (trackedItemId: number | undefined, days: 7 | 30 | 90) =>
  useQuery({
    queryKey: ["compare", "history", trackedItemId, days],
    enabled: Boolean(trackedItemId),
    queryFn: async () => {
      const response = await api.get<ApiEnvelope<TrackedItemHistory>>(
        `/market-prices/tracked-items/${trackedItemId}/history?days=${days}`,
      );
      return response.data;
    },
    staleTime: 60_000,
  });

/** Market-only picker hits. */
export const useCommoditySearch = (q: string) =>
  useQuery({
    queryKey: ["compare", "commodity-search", q],
    enabled: q.trim().length >= 1,
    queryFn: async () => {
      const response = await api.get<ApiEnvelope<CommoditySearchHit[]>>(
        `/compare/search?q=${encodeURIComponent(q.trim())}`,
      );
      return response.data;
    },
    staleTime: 30_000,
  });

export async function fetchCompareResolve(q: string): Promise<CompareResolve> {
  const response = await api.get<ApiEnvelope<CompareResolve>>(
    `/compare/resolve?q=${encodeURIComponent(q.trim())}`,
  );
  return response.data;
}

export const useCompareResolve = (q: string, enabled = true) =>
  useQuery({
    queryKey: ["compare", "resolve", q],
    enabled: enabled && q.trim().length >= 1,
    queryFn: () => fetchCompareResolve(q),
    staleTime: 30_000,
  });

export const useCompareMarketplace = (q: string) =>
  useQuery({
    queryKey: ["compare", "marketplace", q],
    enabled: q.trim().length >= 1,
    queryFn: async () => {
      const response = await api.get<ApiEnvelope<CompareMarketplacePulse>>(
        `/compare/marketplace?q=${encodeURIComponent(q.trim())}`,
      );
      return response.data;
    },
    staleTime: 45_000,
  });

export const useCompareHandoffInsights = (
  q: string,
  lane: MarketplacePrimaryGroup | undefined,
  enabled = true,
) =>
  useQuery({
    queryKey: ["compare", "handoff-insights", q, lane],
    enabled: enabled && q.trim().length >= 1,
    queryFn: async () => {
      const params = new URLSearchParams({ q: q.trim() });
      if (lane) params.set("lane", lane);
      const response = await api.get<ApiEnvelope<CompareHandoffInsights>>(
        `/compare/handoff-insights?${params.toString()}`,
      );
      return response.data;
    },
    staleTime: 45_000,
  });

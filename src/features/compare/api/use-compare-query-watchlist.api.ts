"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { api } from "@/lib/api-client";
import type { MarketplacePrimaryGroup } from "@/features/compare/api/compare.types";

type ApiEnvelope<T> = { status: string; message?: string; data: T };

export type CompareQueryWatchlistItem = {
  id: number;
  query: string;
  lane: MarketplacePrimaryGroup | string;
  notifyEnabled: boolean;
  lastNotifiedAt: string | null;
  createdAt: string;
  href: string;
};

export const compareQueryWatchlistKey = ["compare", "query-watchlist"] as const;

export const useCompareQueryWatchlist = (enabled: boolean) => {
  const queryClient = useQueryClient();

  const list = useQuery({
    queryKey: compareQueryWatchlistKey,
    enabled,
    queryFn: async () => {
      const response = await api.get<ApiEnvelope<CompareQueryWatchlistItem[]>>(
        "/compare/query-watchlist",
      );
      return response.data;
    },
    staleTime: 30_000,
  });

  const invalidate = () =>
    void queryClient.invalidateQueries({ queryKey: compareQueryWatchlistKey });

  const add = useMutation({
    mutationFn: async (body: {
      query: string;
      lane: MarketplacePrimaryGroup;
      notifyEnabled?: boolean;
    }) => {
      const response = await api.post<ApiEnvelope<CompareQueryWatchlistItem[]>, typeof body>(
        "/compare/query-watchlist",
        { body },
      );
      return response.data;
    },
    onSuccess: invalidate,
  });

  const remove = useMutation({
    mutationFn: async (id: number) => {
      const response = await api.delete<ApiEnvelope<CompareQueryWatchlistItem[]>>(
        `/compare/query-watchlist/${id}`,
      );
      return response.data;
    },
    onSuccess: invalidate,
  });

  const patchNotify = useMutation({
    mutationFn: async (input: { id: number; notifyEnabled: boolean }) => {
      const response = await api.patch<
        ApiEnvelope<CompareQueryWatchlistItem[]>,
        { notifyEnabled: boolean }
      >(`/compare/query-watchlist/${input.id}`, {
        body: { notifyEnabled: input.notifyEnabled },
      });
      return response.data;
    },
    onSuccess: invalidate,
  });

  return { list, add, remove, patchNotify };
};

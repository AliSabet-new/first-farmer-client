"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { api } from "@/lib/api-client";

type ApiEnvelope<T> = { status: string; message?: string; data: T };

export type CompareWatchlistItem = {
  id: number;
  trackedItemId: number;
  commodityId: number;
  name: string;
  unit: string | null;
  notifyEnabled: boolean;
  baselinePrice: number | null;
  lastNotifiedDate: string | null;
  createdAt: string;
  href: string;
};

export const compareWatchlistQueryKey = ["compare", "watchlist"] as const;

export const useCompareWatchlist = (enabled: boolean) => {
  const queryClient = useQueryClient();

  const list = useQuery({
    queryKey: compareWatchlistQueryKey,
    enabled,
    queryFn: async () => {
      const response = await api.get<ApiEnvelope<CompareWatchlistItem[]>>("/compare/watchlist");
      return response.data;
    },
    staleTime: 30_000,
  });

  const invalidate = () =>
    void queryClient.invalidateQueries({ queryKey: compareWatchlistQueryKey });

  const add = useMutation({
    mutationFn: async (body: {
      trackedItemId: number;
      commodityId: number;
      name: string;
      unit?: string | null;
      notifyEnabled?: boolean;
    }) => {
      const response = await api.post<ApiEnvelope<CompareWatchlistItem[]>, typeof body>(
        "/compare/watchlist",
        { body },
      );
      return response.data;
    },
    onSuccess: invalidate,
  });

  const remove = useMutation({
    mutationFn: async (trackedItemId: number) => {
      const response = await api.delete<ApiEnvelope<CompareWatchlistItem[]>>(
        `/compare/watchlist/${trackedItemId}`,
      );
      return response.data;
    },
    onSuccess: invalidate,
  });

  const patchNotify = useMutation({
    mutationFn: async (input: { trackedItemId: number; notifyEnabled: boolean }) => {
      const response = await api.patch<
        ApiEnvelope<CompareWatchlistItem[]>,
        { notifyEnabled: boolean }
      >(`/compare/watchlist/${input.trackedItemId}`, {
        body: { notifyEnabled: input.notifyEnabled },
      });
      return response.data;
    },
    onSuccess: invalidate,
  });

  return { list, add, remove, patchNotify };
};

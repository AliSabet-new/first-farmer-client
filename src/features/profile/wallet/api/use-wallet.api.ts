"use client";

import { useInfiniteQuery, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { api } from "@/lib/api-client";

import type {
  WalletApiResponse,
  WalletDepositApiResponse,
  WalletTransactionsApiResponse,
} from "@/features/profile/wallet/api/wallet.types";

const PAGE_LIMIT = 20;

export const walletKeys = {
  all: ["profile", "wallet"] as const,
  detail: () => ["profile", "wallet", "detail"] as const,
  transactions: () => ["profile", "wallet", "transactions"] as const,
};

export const useWallet = () =>
  useQuery({
    queryKey: walletKeys.detail(),
    queryFn: async () => {
      const response = await api.get<WalletApiResponse>("/wallet/mine");
      return response.data;
    },
    staleTime: 30_000,
  });

export const useWalletTransactions = () => {
  const query = useInfiniteQuery({
    queryKey: walletKeys.transactions(),
    queryFn: async ({ pageParam = 0 }) => {
      const response = await api.get<WalletTransactionsApiResponse>("/wallet/mine/transactions", {
        params: { page: pageParam, limit: PAGE_LIMIT },
      });
      return {
        items: response.data?.data ?? [],
        hasNextPage: response.data?.pagination?.hasNextPage ?? false,
      };
    },
    initialPageParam: 0,
    getNextPageParam: (lastPage, _pages, lastPageParam) =>
      lastPage.hasNextPage ? lastPageParam + 1 : undefined,
    staleTime: 15_000,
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

export const useTopUpWallet = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (amount: number) => {
      const response = await api.post<WalletDepositApiResponse, { amount: number }>(
        "/wallet/mine/deposit",
        { body: { amount } },
      );
      return response.data;
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: walletKeys.detail() });
      void queryClient.invalidateQueries({ queryKey: walletKeys.transactions() });
      void queryClient.invalidateQueries({ queryKey: ["profile"] });
    },
  });
};

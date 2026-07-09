"use client";

import { useInfiniteQuery } from "@tanstack/react-query";

import { api } from "@/lib/api-client";

import { ticketKeys } from "@/features/tickets/api/ticket.keys";
import type { TicketListApiResponse } from "@/features/tickets/api/ticket.types";

const PAGE_LIMIT = 20;

export const useMyTickets = () => {
  const query = useInfiniteQuery({
    queryKey: ticketKeys.mine(),
    queryFn: async ({ pageParam = 0 }) => {
      const response = await api.get<TicketListApiResponse>("/tickets/mine", {
        params: { page: pageParam, limit: PAGE_LIMIT },
      });
      return {
        items: response.data?.data ?? [],
        pagination: response.data?.pagination,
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
    waitingCount: items.filter((item) => item.status === "WAITING_USER").length,
  };
};

"use client";

import { useInfiniteQuery, useQuery } from "@tanstack/react-query";

import { api } from "@/lib/api-client";
import { useSession } from "@/providers/session-provider";

import { chatKeys } from "@/features/chat/api/chat.keys";
import type { InboxApiResponse, UnreadCountApiResponse } from "@/features/chat/api/chat.types";

const PAGE_LIMIT = 20;

export const useConversations = () => {
  const query = useInfiniteQuery({
    queryKey: chatKeys.inbox(),
    queryFn: async ({ pageParam = 0 }) => {
      const response = await api.get<InboxApiResponse>("/conversations/mine", {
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

  const items = (query.data?.pages.flatMap((page) => page.items) ?? []).slice().sort((a, b) => {
    // Official channel always first, then other pinned chats, then recency.
    const aBroadcast = a.kind === "BROADCAST" ? 1 : 0;
    const bBroadcast = b.kind === "BROADCAST" ? 1 : 0;
    if (aBroadcast !== bBroadcast) return bBroadcast - aBroadcast;

    const aPinned = a.isPinned ? 1 : 0;
    const bPinned = b.isPinned ? 1 : 0;
    if (aPinned !== bPinned) return bPinned - aPinned;

    const aTime = a.lastMessageAt ? new Date(a.lastMessageAt).getTime() : 0;
    const bTime = b.lastMessageAt ? new Date(b.lastMessageAt).getTime() : 0;
    return bTime - aTime;
  });

  return {
    ...query,
    items,
    isInitialLoading: query.isLoading && !query.data,
    isEmpty: !query.isLoading && items.length === 0,
    canLoadMore: Boolean(query.hasNextPage && !query.isFetchingNextPage),
  };
};

export const useMessagesUnreadCount = () => {
  const { hasSession } = useSession();

  return useQuery({
    queryKey: chatKeys.unread(),
    queryFn: async () => {
      const response = await api.get<UnreadCountApiResponse>("/conversations/mine/unread-count");
      return Number(response.data?.unread ?? 0);
    },
    enabled: hasSession,
    staleTime: 15_000,
    refetchInterval: 60_000,
  });
};

"use client";

import { useMemo } from "react";
import { useInfiniteQuery } from "@tanstack/react-query";

import { api } from "@/lib/api-client";

import { chatKeys } from "@/features/chat/api/chat.keys";
import type { ChatMessage, MessagesApiResponse } from "@/features/chat/api/chat.types";
import { normalizeChatMessage } from "@/features/chat/api/chat.utils";

const PAGE_LIMIT = 30;

export type MessagesPage = {
  items: ChatMessage[];
  oldestId: number | null;
  hasMoreBefore: boolean;
};

export const useMessages = (publicId: string) => {
  const query = useInfiniteQuery({
    queryKey: chatKeys.messages(publicId),
    enabled: Boolean(publicId),
    queryFn: async ({ pageParam }): Promise<MessagesPage> => {
      const response = await api.get<MessagesApiResponse>(
        `/conversations/mine/${publicId}/messages`,
        { params: { limit: PAGE_LIMIT, before: pageParam ?? undefined } },
      );
      return {
        items: (response.data?.data ?? []).map(normalizeChatMessage),
        oldestId: response.data?.cursor?.oldestId ?? null,
        hasMoreBefore: response.data?.cursor?.hasMoreBefore ?? false,
      };
    },
    initialPageParam: undefined as number | undefined,
    getNextPageParam: (lastPage) =>
      lastPage.hasMoreBefore && lastPage.oldestId ? lastPage.oldestId : undefined,
    staleTime: 10_000,
    refetchOnWindowFocus: false,
  });

  // Pages arrive newest-first (page 0 = latest window, page 1 = older...).
  // Reverse page order and flatten so the final list is ascending (oldest → newest).
  const messages = useMemo(() => {
    const pages = query.data?.pages ?? [];
    return [...pages].reverse().flatMap((page) => page.items);
  }, [query.data]);

  return {
    ...query,
    messages,
    isInitialLoading: query.isLoading && !query.data,
    canLoadOlder: Boolean(query.hasNextPage && !query.isFetchingNextPage),
  };
};

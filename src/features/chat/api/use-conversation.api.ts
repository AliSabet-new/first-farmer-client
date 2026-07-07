"use client";

import { useQuery } from "@tanstack/react-query";

import { api } from "@/lib/api-client";

import { chatKeys } from "@/features/chat/api/chat.keys";
import type { ConversationDetailApiResponse } from "@/features/chat/api/chat.types";

export const useConversation = (publicId: string) => {
  return useQuery({
    queryKey: chatKeys.detail(publicId),
    enabled: Boolean(publicId),
    queryFn: async () => {
      const response = await api.get<ConversationDetailApiResponse>(
        `/conversations/mine/${publicId}`,
      );
      return response.data;
    },
    staleTime: 15_000,
  });
};

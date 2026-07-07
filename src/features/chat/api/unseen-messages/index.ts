import { api } from "@/lib/api-client";

import type { UnreadCountApiResponse } from "@/features/chat/api/chat.types";

export const getUnseenMessages = async (token?: string): Promise<number> => {
  if (!token) {
    return 0;
  }

  try {
    const response = await api.get<UnreadCountApiResponse>("/conversations/mine/unread-count");
    return Number(response.data?.unread ?? 0);
  } catch {
    return 0;
  }
};

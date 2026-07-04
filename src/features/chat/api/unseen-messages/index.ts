import { API_URL } from "@/constants";
import { apiRequest } from "@/lib/api-request";

import type { UnseenMessagesResponse } from "@/features/chat/api/unseen-messages/types";

export const getUnseenMessages = async (token: string): Promise<number> => {
  if (!API_URL || !token) {
    return 0;
  }

  const response = await apiRequest<undefined, UnseenMessagesResponse>(
    `${API_URL}/chatrooms/unseen`,
    "GET",
    undefined,
    { Authorization: `Bearer ${token}` },
  );

  if (response.status === "success") {
    return response.data.unSeenMessages;
  }

  return 0;
};


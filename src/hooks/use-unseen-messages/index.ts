"use client";

import { useQuery } from "@tanstack/react-query";

import { API_URL } from "@/constants";
import { useHasMounted } from "@/hooks/use-has-mounted";
import { getAuthToken } from "@/lib/auth-token";

import type { UnseenMessagesResponse } from "@/hooks/use-unseen-messages/types";

const fetchUnseenMessages = async (): Promise<number> => {
  const token = getAuthToken();

  if (!token) {
    return 0;
  }

  const response = await fetch(`${API_URL}/chatrooms/unseen`, {
    method: "GET",
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  if (!response.ok) {
    throw new Error("Failed to fetch unseen messages");
  }

  const data = (await response.json()) as UnseenMessagesResponse;

  if (data.status === "success") {
    return data.data.unSeenMessages;
  }

  return 0;
};

export const useUnseenMessages = () => {
  const hasMounted = useHasMounted();
  const token = hasMounted ? getAuthToken() : undefined;

  return useQuery({
    queryKey: ["chatrooms", "unseen", token],
    queryFn: fetchUnseenMessages,
    enabled: Boolean(token),
  });
};

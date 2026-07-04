import { useQuery } from "@tanstack/react-query";

import { API_URL } from "@/constants";
import { apiRequest } from "@/lib/api-request";

import {
  buildEventsFeedQuery,
  normalizeEventFeedItem,
} from "@/features/events/api/event.utils";
import type { EventFeedApiResponse, EventFeedItem } from "@/features/events/api/event.types";

export const eventsFeedQueryKey = (category?: string | null) => ["events", "feed", category ?? "all"] as const;

export const useEventsFeed = (category?: string | null) => {
  const query = useQuery({
    queryKey: eventsFeedQueryKey(category),
    queryFn: async () => {
      if (!API_URL) return [] as EventFeedItem[];

      const response = await apiRequest<undefined, EventFeedApiResponse>(
        `${API_URL}/events?${buildEventsFeedQuery(0, 50, category)}`,
        "GET",
      );

      return (response.data?.data ?? []).map(normalizeEventFeedItem);
    },
    staleTime: 60_000,
  });

  return {
    events: query.data ?? [],
    isLoading: query.isLoading,
    isError: query.isError,
    refetch: query.refetch,
  };
};

import { useQuery } from "@tanstack/react-query";

import { API_URL } from "@/constants";
import { apiRequest } from "@/lib/api-request";

import { normalizeEventDetailItem } from "@/features/events/api/event.utils";
import type { EventDetailApiResponse, EventDetailItem } from "@/features/events/api/event.types";

export const eventDetailQueryKey = (eventId: number) => ["events", eventId, "detail"] as const;

export const useEventDetail = (eventId: number) => {
  const query = useQuery({
    queryKey: eventDetailQueryKey(eventId),
    enabled: eventId > 0,
    queryFn: async () => {
      if (!API_URL) return null;

      const response = await apiRequest<undefined, EventDetailApiResponse>(
        `${API_URL}/events/${eventId}`,
        "GET",
      );

      return normalizeEventDetailItem(response.data);
    },
    staleTime: 60_000,
    gcTime: Infinity,
  });

  return {
    event: query.data as EventDetailItem | undefined,
    isLoading: query.isLoading,
    isError: query.isError,
    refetch: query.refetch,
  };
};

import { useQuery } from "@tanstack/react-query";

import { API_URL, STORAGE_URL } from "@/constants";
import { apiRequest } from "@/lib/api-request";

import type {
  LandingEventApiItem,
  LandingEventItem,
  LandingEventsApiResponse,
} from "@/features/home/components/landing-events/api/landing-events.types";

const resolveMediaUrl = (value?: string | null): string | null => {
  if (!value?.trim()) return null;

  if (value.startsWith("http://") || value.startsWith("https://")) {
    return value;
  }

  if (!STORAGE_URL) return value;

  return `${STORAGE_URL}${value.startsWith("/") ? value : `/${value}`}`;
};

const normalizeItem = (item: LandingEventApiItem): LandingEventItem | null => {
  const coverImageUrl = resolveMediaUrl(item.coverImage);
  if (!coverImageUrl) return null;

  return {
    id: item.id,
    title: item.title?.trim() || "رویداد",
    slug: item.slug,
    coverImageUrl,
    location: item.location,
    startsAt: item.startsAt,
  };
};

export const useLandingEvents = () => {
  return useQuery({
    queryKey: ["landing", "events"],
    queryFn: async () => {
      if (!API_URL) return [] as LandingEventItem[];

      const response = await apiRequest<undefined, LandingEventsApiResponse>(
        `${API_URL}/landing/events`,
        "GET",
      );

      return (response.data?.items ?? [])
        .map(normalizeItem)
        .filter((item): item is LandingEventItem => item != null)
        .slice(0, 4);
    },
  });
};

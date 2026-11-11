import { useQuery } from "@tanstack/react-query";

import { STORAGE_URL } from "@/constants";
import { landingGet, withLandingCache } from "@/features/home/landing-query";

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

const normalizeItem = (item: LandingEventApiItem): LandingEventItem => {
  return {
    id: item.id,
    title: item.title?.trim() || "رویداد",
    slug: item.slug,
    coverImageUrl: resolveMediaUrl(item.coverImage),
    location: item.location,
    startsAt: item.startsAt,
  };
};

export const fetchLandingEvents = async () => {
  const response = await landingGet<LandingEventsApiResponse>("/landing/events");
  return (response?.data?.items ?? []).map(normalizeItem).slice(0, 8);
};

export const useLandingEvents = (initialData?: LandingEventItem[]) => {
  return useQuery({
    queryKey: ["landing", "events"],
    queryFn: fetchLandingEvents,
    ...withLandingCache(initialData),
  });
};

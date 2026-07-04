import { STORAGE_URL } from "@/constants";

import type {
  EventDetailApiItem,
  EventFeedApiItem,
  EventDetailItem,
  EventFeedItem,
} from "@/features/events/api/event.types";

export const resolveEventMediaUrl = (value?: string | null): string | null => {
  if (!value?.trim()) return null;

  if (value.startsWith("http://") || value.startsWith("https://")) {
    return value;
  }

  if (!STORAGE_URL) return value;

  return `${STORAGE_URL}${value.startsWith("/") ? value : `/${value}`}`;
};

export const formatEventDate = (value: string | null | undefined) => {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";

  return new Intl.DateTimeFormat("fa-IR", {
    year: "numeric",
    month: "long",
    day: "numeric",
    timeZone: "Asia/Tehran",
  }).format(date);
};

export const formatEventTime = (value: string | null | undefined) => {
  if (!value) return null;
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return null;

  return new Intl.DateTimeFormat("fa-IR", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
    timeZone: "Asia/Tehran",
  }).format(date);
};

export const normalizeEventFeedItem = (item: EventFeedApiItem): EventFeedItem => {
  const coverImageUrl = resolveEventMediaUrl(item.coverImage);

  return {
    id: item.id,
    title: item.title?.trim() || "رویداد",
    slug: item.slug,
    coverImageUrl,
    locationLabel: item.location?.trim() || "آنلاین",
    startsAt: item.startsAt,
    endsAt: item.endsAt,
    endTimeLabel: formatEventTime(item.endsAt),
    dateLabel: formatEventDate(item.startsAt),
    description: item.description?.trim() || null,
    category: item.category?.trim() || null,
    executor: item.executor?.trim() || null,
    sponsor: item.sponsor?.trim() || null,
  };
};

export const normalizeEventDetailItem = (item: EventDetailApiItem): EventDetailItem => {
  const base = normalizeEventFeedItem(item);

  const images = (item.media ?? [])
    .filter((media) => media.mediaKind === "IMAGE")
    .sort((a, b) => a.sortOrder - b.sortOrder)
    .map((media) => ({
      id: media.id,
      url: resolveEventMediaUrl(media.filePath),
    }))
    .filter((media): media is { id: number; url: string } => Boolean(media.url));

  const coverImageUrl = resolveEventMediaUrl(item.coverImage) ?? images[0]?.url ?? null;
  const resolvedImages =
    images.length > 0
      ? images
      : coverImageUrl
        ? [{ id: 0, url: coverImageUrl }]
        : [];

  return {
    ...base,
    coverImageUrl,
    images: resolvedImages,
    updatedAt: item.updatedAt,
  };
};

export const buildEventsFeedQuery = (page = 0, limit = 50, category?: string | null) => {
  const params = new URLSearchParams();
  params.set("page", String(page));
  params.set("limit", String(limit));
  if (category?.trim()) params.set("category", category.trim());
  return params.toString();
};

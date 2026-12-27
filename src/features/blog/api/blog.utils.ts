import { STORAGE_URL } from "@/constants";

import { plainTextFromArticleBody } from "@/features/articles/components/article-body.view";
import type {
  BlogPodcastGroupDetail,
  BlogPodcastGroupDetailApi,
  BlogPodcastGroupSummary,
  BlogPodcastGroupSummaryApi,
  BlogPostApiItem,
  BlogPostDetailApiItem,
  BlogPostDetailItem,
  BlogPostItem,
  BlogFeedFilters,
  BlogTagApiItem,
} from "@/features/blog/api/blog.types";

export const resolveBlogMediaUrl = (value?: string | null): string | null => {
  if (!value?.trim()) return null;

  if (value.startsWith("http://") || value.startsWith("https://")) {
    return value;
  }

  if (!STORAGE_URL) return value;

  return `${STORAGE_URL}${value.startsWith("/") ? value : `/${value}`}`;
};

export const formatBlogDate = (value: string | null | undefined) => {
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

export const formatBlogClock = (seconds: number | null | undefined) => {
  if (!seconds || seconds <= 0) return "";
  const total = Math.floor(seconds);
  const minutes = Math.floor(total / 60);
  const rest = total % 60;
  return `${minutes.toLocaleString("fa-IR")}:${rest.toLocaleString("fa-IR", {
    minimumIntegerDigits: 2,
  })}`;
};

export const formatBlogDurationMinutes = (
  seconds: number | null | undefined,
  fallbackMinutes?: number | null,
) => {
  if (seconds && seconds > 0) {
    return `${Math.max(1, Math.round(seconds / 60)).toLocaleString("fa-IR")} دقیقه`;
  }
  if (fallbackMinutes && fallbackMinutes > 0) {
    return `${Math.max(1, Math.round(fallbackMinutes)).toLocaleString("fa-IR")} دقیقه`;
  }
  return "";
};

export const formatBlogDateNumeric = (value: string | null | undefined) => {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";

  return new Intl.DateTimeFormat("fa-IR", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    timeZone: "Asia/Tehran",
  }).format(date);
};

export const formatBlogDateTime = (value: string | null | undefined) => {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";

  return new Intl.DateTimeFormat("fa-IR", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "Asia/Tehran",
  }).format(date);
};

export const estimateBlogReadingTimeMinutes = (text: string | null | undefined) => {
  if (!text?.trim()) return 1;
  const words = text.trim().split(/\s+/).length;
  return Math.max(1, Math.round(words / 180));
};

const toPositiveIntOrNull = (value: unknown) => {
  const num = typeof value === "number" ? value : Number(value);
  if (!Number.isFinite(num) || num <= 0) return null;
  return Math.trunc(num);
};

export const normalizeBlogPostItem = (item: BlogPostApiItem): BlogPostItem => {
  const displayTime = item.publishedAt ?? item.createdAt;
  const excerpt = item.excerpt?.trim() || null;

  return {
    id: item.id,
    title: item.title?.trim() || "مقاله",
    slug: item.slug,
    excerpt,
    coverImageUrl: resolveBlogMediaUrl(item.coverImagePath),
    audioUrl: resolveBlogMediaUrl(item.audioPath),
    videoPublicId: item.videoPublicId?.trim() || null,
    durationSeconds: toPositiveIntOrNull(item.durationSeconds),
    episodeNumber: toPositiveIntOrNull(item.episodeNumber),
    podcastGroupId: toPositiveIntOrNull(item.podcastGroupId),
    hostName: item.hostName?.trim() || null,
    guestName: item.guestName?.trim() || null,
    guestTitle: item.guestTitle?.trim() || null,
    categoryName: item.categoryName?.trim() || null,
    tags: item.tags ?? [],
    publishedAt: item.publishedAt,
    displayTime,
    viewCount: item.viewCount ?? 0,
    readingTimeMinutes:
      typeof item.readingTimeMinutes === "number" && item.readingTimeMinutes > 0
        ? Math.max(1, Math.round(item.readingTimeMinutes))
        : estimateBlogReadingTimeMinutes(excerpt),
  };
};

export const normalizeBlogDetailItem = (item: BlogPostDetailApiItem): BlogPostDetailItem => {
  const base = normalizeBlogPostItem(item);
  const body = item.body?.trim() || null;
  const readingFromBody = estimateBlogReadingTimeMinutes(
    plainTextFromArticleBody(body) || base.excerpt,
  );
  const playback = item.videoPlayback;
  const videoPlayback =
    playback?.publicId?.trim()
      ? {
          publicId: playback.publicId.trim(),
          playerUrl: playback.playerUrl ?? null,
          hlsUrl: playback.hlsUrl ?? null,
          mp4Url: playback.mp4Url ?? null,
          thumbnailUrl: playback.thumbnailUrl ?? null,
          durationSec: toPositiveIntOrNull(playback.durationSec),
        }
      : null;

  return {
    ...base,
    body,
    authorName: item.authorName?.trim() || null,
    dateLabel: formatBlogDate(base.displayTime),
    readingTimeMinutes:
      typeof item.readingTimeMinutes === "number" && item.readingTimeMinutes > 0
        ? Math.max(1, Math.round(item.readingTimeMinutes))
        : readingFromBody,
    updatedAt: item.updatedAt,
    videoPlayback,
    previousEpisode: item.previousEpisode ? normalizeBlogPostItem(item.previousEpisode) : null,
    nextEpisode: item.nextEpisode ? normalizeBlogPostItem(item.nextEpisode) : null,
    podcastGroup: item.podcastGroup ? normalizePodcastGroupSummary(item.podcastGroup) : null,
  };
};

export const normalizePodcastGroupSummary = (
  item: BlogPodcastGroupSummaryApi,
): BlogPodcastGroupSummary => ({
  id: item.id,
  title: item.title?.trim() || "پادکست",
  slug: item.slug,
  description: item.description?.trim() || null,
  coverImageUrl: resolveBlogMediaUrl(item.coverImagePath),
  episodeCount:
    typeof item.episodeCount === "number" && item.episodeCount > 0
      ? Math.round(item.episodeCount)
      : 0,
});

export const normalizePodcastGroupDetail = (
  item: BlogPodcastGroupDetailApi,
): BlogPodcastGroupDetail => ({
  ...normalizePodcastGroupSummary(item),
  episodes: (item.episodes ?? []).map(normalizeBlogPostItem),
});

export const blogPodcastGroupPath = (slug: string) =>
  `/podcast/${encodeURIComponent(slug)}`;

export const buildBlogFeedQuery = (
  page: number,
  limit = 20,
  filters: BlogFeedFilters = {},
) => {
  const params = new URLSearchParams();
  params.set("page", String(page));
  params.set("limit", String(limit));
  params.set("sort", "newest");

  if (filters.search?.trim()) params.set("search", filters.search.trim());
  if (filters.tag) params.set("tag", filters.tag);
  if (filters.excludeId) params.set("excludeId", String(filters.excludeId));

  return params.toString();
};

export const blogPostDetailPath = (id: number) => `/blog/${id}`;

/** Tag filter on /blog via nuqs `?tag=` */
export const blogTagPath = (slug: string) =>
  `/blog?tag=${encodeURIComponent(slug)}`;

export const normalizeBlogTagItem = (item: BlogTagApiItem): BlogTagApiItem => ({
  id: item.id,
  name: item.name,
  slug: item.slug,
  postCount: item.postCount ?? 0,
  todayCount: item.todayCount ?? 0,
  coverImagePath: item.coverImagePath ?? null,
  coverImageUrl: resolveBlogMediaUrl(item.coverImagePath ?? item.coverImageUrl),
  icon: item.icon ?? null,
  iconUrl: resolveBlogMediaUrl(item.icon ?? item.iconUrl),
  displayStyle: item.displayStyle ?? (item.isBold ? "BOLD" : "AUTO"),
  isBold: Boolean(item.isBold) || item.displayStyle === "BOLD",
  sortOrder: item.sortOrder ?? 0,
});

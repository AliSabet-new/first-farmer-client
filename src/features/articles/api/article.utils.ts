import { STORAGE_URL } from "@/constants";

import type {
  ArticleDetailApiItem,
  ArticleFeedApiItem,
  ArticleDetailItem,
  ArticleFeedItem,
} from "@/features/articles/api/article.types";

export const resolveArticleMediaUrl = (value?: string | null): string | null => {
  if (!value?.trim()) return null;

  if (value.startsWith("http://") || value.startsWith("https://")) {
    return value;
  }

  if (!STORAGE_URL) return value;

  return `${STORAGE_URL}${value.startsWith("/") ? value : `/${value}`}`;
};

export const formatArticleDate = (value: string | null | undefined) => {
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

export const formatArticleWeekday = (value = new Date()) => {
  return new Intl.DateTimeFormat("fa-IR", {
    weekday: "long",
    timeZone: "Asia/Tehran",
  }).format(value);
};

export const estimateReadingTimeMinutes = (text: string | null | undefined) => {
  if (!text?.trim()) return 1;
  const words = text.trim().split(/\s+/).length;
  return Math.max(1, Math.round(words / 180));
};

export const normalizeArticleFeedItem = (item: ArticleFeedApiItem): ArticleFeedItem => {
  const displayTime = item.publishedAt ?? item.createdAt;

  return {
    id: item.id,
    title: item.title?.trim() || "خبر",
    slug: item.slug,
    excerpt: item.excerpt?.trim() || null,
    coverImageUrl: resolveArticleMediaUrl(item.coverImagePath),
    categoryName: item.categoryName?.trim() || null,
    kind: item.kind ?? "NEWS",
    tags: item.tags ?? [],
    publishedAt: item.publishedAt,
    displayTime,
    viewCount: item.viewCount ?? 0,
  };
};

export const normalizeArticleDetailItem = (item: ArticleDetailApiItem): ArticleDetailItem => {
  const base = normalizeArticleFeedItem(item);
  const body = item.body?.trim() || null;

  return {
    ...base,
    body,
    authorName: item.authorName?.trim() || null,
    dateLabel: formatArticleDate(base.displayTime),
    readingTimeMinutes: estimateReadingTimeMinutes(body ?? base.excerpt),
    updatedAt: item.updatedAt,
  };
};

export const buildArticlesFeedQuery = (
  page: number,
  limit = 20,
  filters: { search?: string; categoryId?: number | null; kind?: string | null; tag?: string | null } = {},
) => {
  const params = new URLSearchParams();
  params.set("page", String(page));
  params.set("limit", String(limit));
  params.set("sort", "newest");

  if (filters.search?.trim()) params.set("search", filters.search.trim());
  if (filters.categoryId) params.set("categoryId", String(filters.categoryId));
  if (filters.kind) params.set("kind", filters.kind);
  if (filters.tag) params.set("tag", filters.tag);

  return params.toString();
};

export const articleDetailPath = (id: number) => `/news/${id}`;

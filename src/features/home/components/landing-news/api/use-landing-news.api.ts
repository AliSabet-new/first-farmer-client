import { useQuery } from "@tanstack/react-query";

import { API_URL, STORAGE_URL } from "@/constants";
import { apiRequest } from "@/lib/api-request";

import type {
  LandingNewsApiItem,
  LandingNewsApiResponse,
  LandingNewsItem,
} from "@/features/home/components/landing-news/api/landing-news.types";

const resolveMediaUrl = (value?: string | null): string | null => {
  if (!value?.trim()) return null;

  if (value.startsWith("http://") || value.startsWith("https://")) {
    return value;
  }

  if (!STORAGE_URL) return value;

  return `${STORAGE_URL}${value.startsWith("/") ? value : `/${value}`}`;
};

const normalizeItem = (item: LandingNewsApiItem): LandingNewsItem | null => {
  const coverImageUrl = resolveMediaUrl(item.coverImagePath);
  if (!coverImageUrl) return null;

  return {
    id: item.id,
    title: item.title?.trim() || "خبر",
    slug: item.slug,
    coverImageUrl,
    categoryName: item.categoryName,
    publishedAt: item.publishedAt,
  };
};

export const useLandingNews = () => {
  return useQuery({
    queryKey: ["landing", "news"],
    queryFn: async () => {
      if (!API_URL) return [] as LandingNewsItem[];

      const response = await apiRequest<undefined, LandingNewsApiResponse>(
        `${API_URL}/landing/news`,
        "GET",
      );

      return (response.data?.items ?? [])
        .map(normalizeItem)
        .filter((item): item is LandingNewsItem => item != null)
        .slice(0, 8);
    },
  });
};

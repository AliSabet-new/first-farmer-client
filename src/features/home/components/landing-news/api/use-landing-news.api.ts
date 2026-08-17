import { useQuery } from "@tanstack/react-query";

import { API_URL } from "@/constants";
import { apiRequest } from "@/lib/api-request";

import type { LandingNewsApiItem, LandingNewsApiResponse, LandingNewsItem } from "@/features/home/components/landing-news/api/landing-news.types";

const normalizeItem = (item: LandingNewsApiItem): LandingNewsItem | null => {
  const title = item.title?.trim();
  if (!title) return null;

  const type = item.type?.trim() || null;
  const blogPriority =
    item.blogPriority != null && Number.isFinite(Number(item.blogPriority))
      ? Number(item.blogPriority)
      : null;

  return {
    id: item.id,
    title,
    blogPriority,
    type,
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
        .slice(0, 12);
    },
  });
};

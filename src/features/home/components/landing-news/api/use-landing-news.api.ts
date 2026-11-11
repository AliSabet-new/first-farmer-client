import { useQuery } from "@tanstack/react-query";

import { landingGet, withLandingCache } from "@/features/home/landing-query";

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

export const fetchLandingNews = async () => {
  const response = await landingGet<LandingNewsApiResponse>("/landing/news");
  return (response?.data?.items ?? [])
    .map(normalizeItem)
    .filter((item): item is LandingNewsItem => item != null)
    .slice(0, 12);
};

export const useLandingNews = (initialData?: LandingNewsItem[]) => {
  return useQuery({
    queryKey: ["landing", "news"],
    queryFn: fetchLandingNews,
    ...withLandingCache(initialData),
  });
};

"use client";

import { useQuery } from "@tanstack/react-query";

import { API_URL } from "@/constants";
import { apiRequest } from "@/lib/api-request";

import { normalizeArticleFeedItem } from "@/features/articles/api/article.utils";
import type { ArticleFeedItem } from "@/features/articles/api/article.types";
import type { LandingNewsApiResponse } from "@/features/home/components/landing-news/api/landing-news.types";

export const useArticleHeadlines = (limit = 6) => {
  return useQuery({
    queryKey: ["articles", "headlines", limit],
    queryFn: async () => {
      if (!API_URL) return [] as ArticleFeedItem[];

      const response = await apiRequest<undefined, LandingNewsApiResponse>(
        `${API_URL}/landing/news?articleLimit=${limit}`,
        "GET",
      );

      return (response.data?.items ?? [])
        .map(normalizeArticleFeedItem)
        .filter((item) => Boolean(item.coverImageUrl));
    },
    staleTime: 60_000,
  });
};

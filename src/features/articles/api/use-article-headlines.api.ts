"use client";

import { useQuery } from "@tanstack/react-query";

import { API_URL } from "@/constants";
import { apiRequest } from "@/lib/api-request";

import { normalizeArticleFeedItem } from "@/features/articles/api/article.utils";
import type {
  ArticleFeedApiItem,
  ArticleFeedItem,
} from "@/features/articles/api/article.types";

type ArticleHeadlinesApiResponse = {
  status: string;
  message: string;
  data: {
    items: ArticleFeedApiItem[];
  };
};

export const useArticleHeadlines = (
  limit = 6,
  options: { enabled?: boolean } = {},
) => {
  const enabled = options.enabled ?? true;

  return useQuery({
    queryKey: ["articles", "headlines", limit],
    enabled,
    queryFn: async () => {
      if (!API_URL) return [] as ArticleFeedItem[];

      const response = await apiRequest<undefined, ArticleHeadlinesApiResponse>(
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

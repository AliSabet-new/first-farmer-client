"use client";

import { useQuery } from "@tanstack/react-query";

import { API_URL } from "@/constants";
import { apiRequest } from "@/lib/api-request";

import { normalizeArticleDetailItem } from "@/features/articles/api/article.utils";
import type { ArticleDetailApiResponse, ArticleDetailItem } from "@/features/articles/api/article.types";

export const articleDetailQueryKey = (articleId: number) => ["articles", articleId, "detail"] as const;

export const useArticleDetail = (articleId: number) => {
  const query = useQuery({
    queryKey: articleDetailQueryKey(articleId),
    enabled: articleId > 0,
    queryFn: async () => {
      if (!API_URL) return null;

      const response = await apiRequest<undefined, ArticleDetailApiResponse>(
        `${API_URL}/articles/${articleId}`,
        "GET",
      );

      return normalizeArticleDetailItem(response.data);
    },
    staleTime: 60_000,
    gcTime: Infinity,
  });

  return {
    article: query.data as ArticleDetailItem | undefined,
    isLoading: query.isLoading,
    isError: query.isError,
    refetch: query.refetch,
  };
};

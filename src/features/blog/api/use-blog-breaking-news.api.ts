"use client";

import { useQuery } from "@tanstack/react-query";

import { API_URL } from "@/constants";
import { apiRequest } from "@/lib/api-request";

export type BlogBreakingNewsItem = {
  id: number;
  title: string;
};

type BlogBreakingNewsApiResponse = {
  status: string;
  message: string;
  data: {
    items: Array<{
      id: number;
      title: string | null;
    }>;
  };
};

export const useBlogBreakingNews = (limit = 8) =>
  useQuery({
    queryKey: ["blog", "breaking-news", limit],
    queryFn: async () => {
      if (!API_URL) return [] as BlogBreakingNewsItem[];

      const response = await apiRequest<undefined, BlogBreakingNewsApiResponse>(
        `${API_URL}/articles/breaking-news?limit=${limit}`,
        "GET",
      );

      return (response.data?.items ?? [])
        .map((item) => ({
          id: item.id,
          title: item.title?.trim() || "",
        }))
        .filter((item) => Boolean(item.title));
    },
    staleTime: 60_000,
  });

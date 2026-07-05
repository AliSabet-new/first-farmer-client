"use client";

import { useQuery } from "@tanstack/react-query";

import { API_URL } from "@/constants";
import { apiRequest } from "@/lib/api-request";

import type { BlogCategoriesApiResponse } from "@/features/blog/api/blog.types";

export const useBlogCategories = () => {
  return useQuery({
    queryKey: ["blog", "categories"],
    queryFn: async () => {
      if (!API_URL) return [];

      const response = await apiRequest<undefined, BlogCategoriesApiResponse>(
        `${API_URL}/blog/categories`,
        "GET",
      );

      return response.data ?? [];
    },
    staleTime: 5 * 60_000,
  });
};

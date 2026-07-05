"use client";

import { useQuery } from "@tanstack/react-query";

import { API_URL } from "@/constants";
import { apiRequest } from "@/lib/api-request";

export type SearchSuggestionsApiResponse = {
  status: string;
  message: string;
  data: {
    title: string;
    terms: string[];
  };
};

export const useSearchSuggestions = () => {
  return useQuery({
    queryKey: ["search", "suggestions"],
    queryFn: async () => {
      if (!API_URL) {
        return { title: "جستجوهای پرطرفدار :", terms: [] as string[] };
      }

      const response = await apiRequest<undefined, SearchSuggestionsApiResponse>(
        `${API_URL}/search/suggestions`,
        "GET",
      );

      return response.data ?? { title: "جستجوهای پرطرفدار :", terms: [] };
    },
    staleTime: 60_000,
  });
};

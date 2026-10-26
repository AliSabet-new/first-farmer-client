"use client";

import { useQuery } from "@tanstack/react-query";

import { api } from "@/lib/api-client";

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
      const response = await api.get<SearchSuggestionsApiResponse>(
        "/search/suggestions",
      );
      return (
        response.data ?? { title: "جستجوهای پرطرفدار", terms: [] as string[] }
      );
    },
    staleTime: 60_000,
  });
};

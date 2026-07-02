"use client";

import { useQuery } from "@tanstack/react-query";

import { API_URL } from "@/constants";
import { useDebounce } from "@/hooks/use-debounce";
import { getAuthToken } from "@/lib/auth-token";
import { useSearchStore } from "@/store/use-search-store";

import type { SearchListResponse } from "@/hooks/use-search-list/types";

const fetchSearchList = async (query: string): Promise<SearchListResponse> => {
  const token = getAuthToken();
  const headers: Record<string, string> = {};

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(
    `${API_URL}/search?q=${encodeURIComponent(query)}`,
    { headers },
  );

  if (!response.ok) {
    throw new Error("خطا در دریافت نتایج جستجو");
  }

  return response.json() as Promise<SearchListResponse>;
};

export const useSearchList = () => {
  const query = useSearchStore((state) => state.query);
  const debouncedQuery = useDebounce(query.trim(), 350);

  return useQuery({
    queryKey: ["search", debouncedQuery],
    queryFn: () => fetchSearchList(debouncedQuery),
    enabled: debouncedQuery.length > 0,
  });
};

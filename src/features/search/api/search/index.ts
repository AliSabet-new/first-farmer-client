import { API_URL } from "@/constants";
import { apiRequest } from "@/lib/api-request";
import { getAuthToken } from "@/lib/auth-token";

import type { SearchListResponse } from "@/features/search/api/search-list/types";

export const getSearchList = async (
  query: string,
): Promise<SearchListResponse> => {
  if (!API_URL) {
    return {
      status: "success",
      data: { ads: [], properties: [] },
    };
  }

  const token = getAuthToken();
  const headers: Record<string, string> = {};

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  return apiRequest<undefined, SearchListResponse>(
    `${API_URL}/search?q=${encodeURIComponent(query)}`,
    "GET",
    undefined,
    headers,
  );
};

import { API_URL } from "@/constants";
import { api } from "@/lib/api-client";

import type { SearchFilter, SearchListResponse } from "@/features/search/api/search-list/types";

export const getSearchList = async (
  query: string,
  scope: SearchFilter = "all",
  options?: { forceOriginal?: boolean },
): Promise<SearchListResponse> => {
  if (!API_URL) {
    return {
      status: "success",
      data: { ads: [], properties: [] },
    };
  }

  // Cookies are httpOnly — send credentials via api client (includes refresh-on-401).
  return api.get<SearchListResponse>(`/search`, {
    params: {
      q: query,
      scope,
      ...(options?.forceOriginal ? { forceOriginal: "1" } : {}),
    },
  });
};

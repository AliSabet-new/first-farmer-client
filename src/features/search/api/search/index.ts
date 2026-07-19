import { API_URL } from "@/constants";
import { api } from "@/lib/api-client";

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

  return api.get<SearchListResponse>(`/search`, {
    params: { q: query },
  });
};

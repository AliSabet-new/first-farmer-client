"use client";

import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { parseAsString, useQueryState } from "nuqs";

import { getSearchList } from "@/features/search/api/search-list";
import { SEARCH_QUERY_PARAM } from "@/features/search/search.params";

export const useSearchList = () => {
  const [query] = useQueryState(
    SEARCH_QUERY_PARAM,
    parseAsString.withDefault(""),
  );
  const [debouncedQuery, setDebouncedQuery] = useState(query);

  useEffect(() => {
    if (!query) {
      setDebouncedQuery("");
      return;
    }

    const timer = setTimeout(() => {
      setDebouncedQuery(query);
    }, 400);

    return () => clearTimeout(timer);
  }, [query]);

  return useQuery({
    queryKey: ["search-list", debouncedQuery],
    queryFn: () => getSearchList(debouncedQuery),
    enabled: debouncedQuery.trim().length > 0,
    staleTime: 30_000,
  });
};

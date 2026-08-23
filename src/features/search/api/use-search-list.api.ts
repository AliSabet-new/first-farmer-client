"use client";

import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { parseAsString, parseAsStringEnum, useQueryState } from "nuqs";

import { getSearchList } from "@/features/search/api/search-list";
import {
  SEARCH_QUERY_PARAM,
  SEARCH_SCOPE_PARAM,
  SEARCH_SCOPE_VALUES,
} from "@/features/search/search.params";

export const useSearchList = () => {
  const [query] = useQueryState(
    SEARCH_QUERY_PARAM,
    parseAsString.withDefault(""),
  );
  const [scope] = useQueryState(
    SEARCH_SCOPE_PARAM,
    parseAsStringEnum([...SEARCH_SCOPE_VALUES]),
  );
  const [debouncedQuery, setDebouncedQuery] = useState(query);
  const activeScope = scope ?? "all";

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
    queryKey: ["search-list", debouncedQuery, activeScope],
    queryFn: () => getSearchList(debouncedQuery, activeScope),
    enabled: debouncedQuery.trim().length > 0,
    staleTime: 30_000,
  });
};

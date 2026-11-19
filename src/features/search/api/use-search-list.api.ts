"use client";

import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { parseAsBoolean, parseAsString, parseAsStringEnum, useQueryState } from "nuqs";

import { getSearchList } from "@/features/search/api/search-list";
import {
  SEARCH_FORCE_ORIGINAL_PARAM,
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
  const [forceOriginal] = useQueryState(
    SEARCH_FORCE_ORIGINAL_PARAM,
    parseAsBoolean.withDefault(false),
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
    queryKey: ["search-list", debouncedQuery, activeScope, forceOriginal],
    queryFn: () =>
      getSearchList(debouncedQuery, activeScope, {
        forceOriginal: Boolean(forceOriginal),
      }),
    enabled: debouncedQuery.trim().length > 0,
    staleTime: 30_000,
  });
};

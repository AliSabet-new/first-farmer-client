"use client";

import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";

import { getSearchList } from "@/features/search/api/search-list";
import { useSearchStore } from "@/store/use-search-store";

export const useSearchList = () => {
  const query = useSearchStore((state) => state.query);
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

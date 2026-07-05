"use client";

import { useEffect, useRef } from "react";

import { useSearchStore } from "@/store/use-search-store";

import type { SearchListResponse } from "@/features/search/api/search-list/types";

const SCROLL_KEY = "searchPageScrollY";
const QUERY_KEY = "searchPageQuery";

type UseSearchPageSessionOptions = {
  data?: SearchListResponse;
};

export const useSearchPageSession = ({ data }: UseSearchPageSessionOptions) => {
  const query = useSearchStore((state) => state.query);
  const setQuery = useSearchStore((state) => state.setQuery);
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const hasRestoredQuery = useRef(false);
  const hasRestoredScroll = useRef(false);

  useEffect(() => {
    if (hasRestoredQuery.current) return;

    const savedQuery = sessionStorage.getItem(QUERY_KEY);
    if (savedQuery && !query) {
      setQuery(savedQuery);
    }

    hasRestoredQuery.current = true;
  }, [query, setQuery]);

  useEffect(() => {
    if (hasRestoredScroll.current || !data?.data) return;

    const savedScrollY = sessionStorage.getItem(SCROLL_KEY);
    const savedQuery = sessionStorage.getItem(QUERY_KEY);

    if (!savedScrollY || (savedQuery && savedQuery !== query)) {
      hasRestoredScroll.current = true;
      return;
    }

    const scrollY = Number.parseInt(savedScrollY, 10);
    if (Number.isNaN(scrollY) || scrollY <= 0) {
      hasRestoredScroll.current = true;
      return;
    }

    requestAnimationFrame(() => {
      if (scrollContainerRef.current) {
        scrollContainerRef.current.scrollTop = scrollY;
        hasRestoredScroll.current = true;
      }
    });
  }, [data, query]);

  const saveSessionBeforeNavigate = () => {
    if (!scrollContainerRef.current) return;

    const scrollY = scrollContainerRef.current.scrollTop;
    if (scrollY > 0) {
      sessionStorage.setItem(SCROLL_KEY, scrollY.toString());
      if (query) sessionStorage.setItem(QUERY_KEY, query);
    }
  };

  const clearSavedSession = () => {
    sessionStorage.removeItem(QUERY_KEY);
    sessionStorage.removeItem(SCROLL_KEY);
  };

  return {
    scrollContainerRef,
    saveSessionBeforeNavigate,
    clearSavedSession,
  };
};

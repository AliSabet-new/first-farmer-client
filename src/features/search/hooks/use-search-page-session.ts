"use client";

import { useEffect, useRef } from "react";
import { parseAsString, useQueryState } from "nuqs";

import { SEARCH_QUERY_PARAM } from "@/features/search/search.params";

import type { SearchListResponse } from "@/features/search/api/search-list/types";

const SCROLL_KEY = "searchPageScrollY";
const QUERY_KEY = "searchPageQuery";
/** Set when leaving search for a result so remount does not autofocus (mobile keyboard). */
const SKIP_AUTOFOCUS_KEY = "searchPageSkipAutofocus";

export const consumeSearchPageSkipAutofocus = () => {
  if (typeof window === "undefined") return false;
  const skip = sessionStorage.getItem(SKIP_AUTOFOCUS_KEY) === "1";
  if (skip) sessionStorage.removeItem(SKIP_AUTOFOCUS_KEY);
  return skip;
};

type UseSearchPageSessionOptions = {
  data?: SearchListResponse;
};

export const useSearchPageSession = ({ data }: UseSearchPageSessionOptions) => {
  const [query, setQuery] = useQueryState(
    SEARCH_QUERY_PARAM,
    parseAsString.withDefault(""),
  );
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const hasRestoredQuery = useRef(false);
  const hasRestoredScroll = useRef(false);

  useEffect(() => {
    if (hasRestoredQuery.current) return;

    const savedQuery = sessionStorage.getItem(QUERY_KEY);
    if (savedQuery && !query) {
      void setQuery(savedQuery);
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
    sessionStorage.setItem(SKIP_AUTOFOCUS_KEY, "1");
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
    sessionStorage.removeItem(SKIP_AUTOFOCUS_KEY);
  };

  return {
    scrollContainerRef,
    saveSessionBeforeNavigate,
    clearSavedSession,
  };
};

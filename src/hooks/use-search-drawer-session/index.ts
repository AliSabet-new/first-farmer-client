"use client";

import { useEffect, useRef } from "react";

import { useSearchStore } from "@/store/use-search-store";

import type { SearchListResponse } from "@/features/search/api/search-list/types";

const SCROLL_KEY = "searchDrawerScrollY";
const QUERY_KEY = "searchDrawerQuery";

interface UseSearchDrawerSessionOptions {
  isOpen: boolean;
  data?: SearchListResponse;
}

export const useSearchDrawerSession = ({
  isOpen,
  data,
}: UseSearchDrawerSessionOptions) => {
  const query = useSearchStore((state) => state.query);
  const setQuery = useSearchStore((state) => state.setQuery);
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const hasRestoredQuery = useRef(false);
  const hasRestoredScroll = useRef(false);

  useEffect(() => {
    if (!isOpen) {
      hasRestoredQuery.current = false;
      hasRestoredScroll.current = false;

      if (scrollContainerRef.current) {
        const scrollY = scrollContainerRef.current.scrollTop;

        if (scrollY > 0 && query) {
          sessionStorage.setItem(SCROLL_KEY, scrollY.toString());
          sessionStorage.setItem(QUERY_KEY, query);
        } else if (!query) {
          sessionStorage.removeItem(QUERY_KEY);
          sessionStorage.removeItem(SCROLL_KEY);
        }
      }
    }
  }, [isOpen, query]);

  useEffect(() => {
    if (!isOpen || hasRestoredQuery.current) {
      return;
    }

    const savedScrollY = sessionStorage.getItem(SCROLL_KEY);
    const savedQuery = sessionStorage.getItem(QUERY_KEY);
    const currentQuery = useSearchStore.getState().query;

    if (savedScrollY && savedQuery && !currentQuery) {
      setQuery(savedQuery);
    }

    hasRestoredQuery.current = true;
  }, [isOpen, setQuery]);

  useEffect(() => {
    if (!isOpen || hasRestoredScroll.current || !data?.data) {
      return;
    }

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

    const restoreScroll = () => {
      const container = scrollContainerRef.current;

      if (!container || container.scrollHeight < scrollY) {
        return false;
      }

      requestAnimationFrame(() => {
        if (scrollContainerRef.current) {
          scrollContainerRef.current.scrollTop = scrollY;
          hasRestoredScroll.current = true;
        }
      });

      return true;
    };

    if (!restoreScroll()) {
      let attempts = 0;
      const interval = setInterval(() => {
        attempts += 1;

        if (restoreScroll() || attempts >= 40) {
          clearInterval(interval);

          if (attempts >= 40) {
            hasRestoredScroll.current = true;
          }
        }
      }, 50);

      return () => clearInterval(interval);
    }
  }, [isOpen, data, query]);

  const saveSessionBeforeNavigate = () => {
    if (!scrollContainerRef.current) {
      return;
    }

    const scrollY = scrollContainerRef.current.scrollTop;

    if (scrollY > 0) {
      sessionStorage.setItem(SCROLL_KEY, scrollY.toString());

      if (query) {
        sessionStorage.setItem(QUERY_KEY, query);
      }
    }
  };

  const clearSavedSession = () => {
    sessionStorage.removeItem(QUERY_KEY);
    sessionStorage.removeItem(SCROLL_KEY);
    hasRestoredQuery.current = true;
  };

  return {
    scrollContainerRef,
    saveSessionBeforeNavigate,
    clearSavedSession,
  };
};

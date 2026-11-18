"use client";

import { useCallback, useEffect, useState } from "react";

import { foldPersianForSearch } from "@/lib/persian-search";

const MAX_RECENT = 4;

const storageKey = (feedKey: string) => `feedSearchRecent:${feedKey}`;

const readRecent = (feedKey: string): string[] => {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(storageKey(feedKey));
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter((item): item is string => typeof item === "string")
      .map((item) => item.trim())
      .filter(Boolean)
      .slice(0, MAX_RECENT);
  } catch {
    return [];
  }
};

const writeRecent = (feedKey: string, terms: string[]) => {
  window.localStorage.setItem(
    storageKey(feedKey),
    JSON.stringify(terms.slice(0, MAX_RECENT)),
  );
};

export const useFeedRecentSearches = (feedKey: string) => {
  const [recent, setRecent] = useState<string[]>([]);

  useEffect(() => {
    setRecent(readRecent(feedKey));
  }, [feedKey]);

  const addRecent = useCallback(
    (term: string) => {
      const nextTerm = term.trim();
      if (!nextTerm) return;
      setRecent((prev) => {
        const next = [
          nextTerm,
          ...prev.filter(
            (item) => foldPersianForSearch(item) !== foldPersianForSearch(nextTerm),
          ),
        ].slice(0, MAX_RECENT);
        writeRecent(feedKey, next);
        return next;
      });
    },
    [feedKey],
  );

  const removeRecent = useCallback(
    (term: string) => {
      setRecent((prev) => {
        const next = prev.filter((item) => item !== term);
        writeRecent(feedKey, next);
        return next;
      });
    },
    [feedKey],
  );

  const clearRecent = useCallback(() => {
    writeRecent(feedKey, []);
    setRecent([]);
  }, [feedKey]);

  return { recent, addRecent, removeRecent, clearRecent };
};

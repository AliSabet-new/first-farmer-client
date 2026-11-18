"use client";

import { useCallback, useEffect, useState } from "react";

import { foldPersianForSearch } from "@/lib/persian-search";

const STORAGE_KEY = "searchPageRecentTerms";
const MAX_RECENT = 4;

const readRecent = (): string[] => {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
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

const writeRecent = (terms: string[]) => {
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(terms.slice(0, MAX_RECENT)));
};

export const useRecentSearches = () => {
  const [recent, setRecent] = useState<string[]>([]);

  useEffect(() => {
    setRecent(readRecent());
  }, []);

  const addRecent = useCallback((term: string) => {
    const nextTerm = term.trim();
    if (!nextTerm) return;

    setRecent((prev) => {
      const next = [
        nextTerm,
        ...prev.filter(
          (item) => foldPersianForSearch(item) !== foldPersianForSearch(nextTerm),
        ),
      ].slice(0, MAX_RECENT);
      writeRecent(next);
      return next;
    });
  }, []);

  const removeRecent = useCallback((term: string) => {
    setRecent((prev) => {
      const next = prev.filter((item) => item !== term);
      writeRecent(next);
      return next;
    });
  }, []);

  return { recent, addRecent, removeRecent };
};

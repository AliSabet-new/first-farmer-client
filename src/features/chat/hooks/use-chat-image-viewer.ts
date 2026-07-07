"use client";

import { useCallback, useEffect, useState } from "react";

const PARAM = "photo";

const getUrl = () => new URL(window.location.href);

const pushIndex = (index: number) => {
  const url = getUrl();
  url.searchParams.set(PARAM, String(index));
  window.history.pushState({ [PARAM]: index }, "", url.toString());
};

const replaceIndex = (index: number) => {
  const url = getUrl();
  url.searchParams.set(PARAM, String(index));
  window.history.replaceState({ [PARAM]: index }, "", url.toString());
};

/**
 * Controls a full-screen chat image viewer whose open state is reflected in the URL
 * (?photo=<index>) so the browser back button closes it and links are shareable.
 */
export const useChatImageViewer = (imageCount: number) => {
  const [index, setIndex] = useState(-1);
  const [mounted, setMounted] = useState(false);

  const isValid = useCallback(
    (value: number) => Number.isInteger(value) && value >= 0 && value < imageCount,
    [imageCount],
  );

  const readUrl = useCallback(() => {
    const raw = getUrl().searchParams.get(PARAM);
    if (raw === null) return -1;
    const value = Number(raw);
    return isValid(value) ? value : -1;
  }, [isValid]);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!mounted || imageCount === 0) return;
    setIndex(readUrl());
  }, [mounted, imageCount, readUrl]);

  useEffect(() => {
    const onPop = () => setIndex(readUrl());
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, [readUrl]);

  const open = useCallback(
    (value: number) => {
      if (!isValid(value)) return;
      setIndex(value);
      pushIndex(value);
    },
    [isValid],
  );

  const changeIndex = useCallback(
    (value: number) => {
      if (!isValid(value)) return;
      setIndex(value);
      replaceIndex(value);
    },
    [isValid],
  );

  const close = useCallback(() => {
    if (index >= 0) {
      window.history.back();
      return;
    }
    setIndex(-1);
  }, [index]);

  return { index, open, changeIndex, close, isOpen: index >= 0 };
};

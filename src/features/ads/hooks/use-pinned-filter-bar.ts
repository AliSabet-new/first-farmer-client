"use client";

import { useEffect, useRef, useState } from "react";

export const usePinnedFilterBar = (searchBarHeight: number) => {
  const filterBarRef = useRef<HTMLDivElement>(null);
  const sentinelRef = useRef<HTMLDivElement>(null);
  const [filterBarHeight, setFilterBarHeight] = useState(0);
  const [isPinned, setIsPinned] = useState(false);

  useEffect(() => {
    const element = filterBarRef.current;
    if (!element) return;

    const measure = () => setFilterBarHeight(element.offsetHeight);
    measure();

    const observer = new ResizeObserver(measure);
    observer.observe(element);
    window.addEventListener("resize", measure);

    return () => {
      observer.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, []);

  useEffect(() => {
    const sentinel = sentinelRef.current;
    if (!sentinel) return;

    const topOffset = searchBarHeight > 0 ? searchBarHeight : 56;
    const observer = new IntersectionObserver(
      ([entry]) => setIsPinned(!entry.isIntersecting),
      {
        root: null,
        rootMargin: `-${topOffset}px 0px 0px 0px`,
        threshold: 0,
      },
    );

    observer.observe(sentinel);
    return () => observer.disconnect();
  }, [searchBarHeight]);

  return {
    filterBarRef,
    sentinelRef,
    filterBarHeight,
    isPinned,
    pinnedTop: searchBarHeight > 0 ? searchBarHeight : 56,
  };
};

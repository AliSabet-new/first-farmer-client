"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";

import {
  resetListScrollForFilterChange,
  shouldPreserveListScroll,
  setListScrollPages,
  type ListScrollSessionConfig,
} from "@/lib/list-scroll-session";

type UseListScrollRestoreOptions = {
  listLength: number;
  currentPage: number;
  hasNextPage: boolean;
  fetchNextPage: () => void;
  isFetchingNextPage: boolean;
  isListLoading: boolean;
  paginationEnabled?: boolean;
  filterKey?: string;
};

const MAX_RESTORE_MS = 10_000;
const MAX_RESTORE_MS_NO_PAGINATION = 2_500;

function readScrollY(config: ListScrollSessionConfig): number {
  const raw = sessionStorage.getItem(config.scrollYKey);
  const y = raw ? parseInt(raw, 10) : 0;
  return !isNaN(y) && y > 0 ? y : 0;
}

function readDetailIdFromPath(pathname: string): string | null {
  const match = pathname.match(/\/(\d+)(?:\/|$)/);
  return match?.[1] ?? null;
}

function isListScrollRoute(pathname: string, config: ListScrollSessionConfig): boolean {
  return pathname === config.listPath || (config.alternateListPaths?.includes(pathname) ?? false);
}

export function useListScrollRestore(
  config: ListScrollSessionConfig,
  {
    listLength,
    currentPage,
    hasNextPage,
    fetchNextPage,
    isFetchingNextPage,
    isListLoading,
    paginationEnabled = true,
    filterKey = "",
  }: UseListScrollRestoreOptions,
) {
  const pathname = usePathname();
  const restoreDone = useRef(false);
  const [isRestoring, setIsRestoring] = useState(false);

  const isListRoute = isListScrollRoute(pathname, config);

  useLayoutEffect(() => {
    if (!isListRoute) return;
    if (!paginationEnabled) return;
    setListScrollPages(config.listPath, Math.max(currentPage, 1));
  }, [isListRoute, config.listPath, currentPage, paginationEnabled]);

  useLayoutEffect(() => {
    if (!isListRoute) return;

    if (!shouldPreserveListScroll(config)) {
      restoreDone.current = false;
      setIsRestoring(false);
      document.body.style.overflow = "";
      return;
    }

    restoreDone.current = false;
    setIsRestoring(true);
    document.body.style.overflow = "hidden";

    const scrollY = readScrollY(config);
    if (scrollY > 0) {
      window.scrollTo({ top: scrollY, left: 0, behavior: "instant" });
    }
  }, [isListRoute, config]);

  useEffect(() => {
    if (!isListRoute) return;
    window.history.scrollRestoration = "manual";
    return () => {
      window.history.scrollRestoration = "auto";
      document.body.style.overflow = "";
    };
  }, [isListRoute]);

  useEffect(() => {
    if (!isListRoute) return;

    const maySave = () => restoreDone.current || !shouldPreserveListScroll(config);

    const save = () => {
      if (!maySave()) return;
      const scrollY = window.scrollY || document.documentElement.scrollTop;
      sessionStorage.setItem(config.scrollYKey, String(scrollY));
      if (paginationEnabled && currentPage > 0) {
        sessionStorage.setItem(config.pagesKey, String(currentPage));
      }
      if (filterKey) {
        sessionStorage.setItem(config.filterKeyKey, filterKey);
      }
    };

    let ticking = false;
    const onScroll = () => {
      if (!maySave()) return;
      if (!ticking) {
        requestAnimationFrame(() => {
          save();
          ticking = false;
        });
        ticking = true;
      }
    };

    const onClick = (event: MouseEvent) => {
      const link = (event.target as HTMLElement).closest("a");
      if (!link?.href) return;
      try {
        const url = new URL(link.href, window.location.origin);
        if (
          config.detailPathPattern.test(url.pathname) &&
          isListScrollRoute(window.location.pathname, config)
        ) {
          save();
          sessionStorage.setItem(config.pendingKey, "1");
          sessionStorage.removeItem(config.restoredKey);
          if (filterKey) {
            sessionStorage.setItem(config.filterKeyKey, filterKey);
          }
          const detailId = readDetailIdFromPath(url.pathname);
          if (detailId) {
            sessionStorage.setItem(config.selectedIdKey, detailId);
          }
        }
      } catch {
        /* ignore malformed URLs */
      }
    };

    if (maySave()) save();

    window.addEventListener("scroll", onScroll, { passive: true });
    document.addEventListener("click", onClick, true);
    window.addEventListener("beforeunload", save);

    return () => {
      window.removeEventListener("scroll", onScroll);
      document.removeEventListener("click", onClick, true);
      window.removeEventListener("beforeunload", save);
    };
  }, [isListRoute, config, currentPage, paginationEnabled, filterKey]);

  useEffect(() => {
    if (!isListRoute) return;
    if (restoreDone.current) return;

    if (!shouldPreserveListScroll(config)) {
      restoreDone.current = true;
      setIsRestoring(false);
      document.body.style.overflow = "";
      return;
    }

    const scrollY = readScrollY(config);
    const selectedId = sessionStorage.getItem(config.selectedIdKey);
    const savedFilterKey = sessionStorage.getItem(config.filterKeyKey) ?? "";
    const filterMismatch = Boolean(filterKey && savedFilterKey && savedFilterKey !== filterKey);
    const shouldPaginate = paginationEnabled && !filterMismatch && scrollY > 0;

    const finish = () => {
      document.body.style.overflow = "";
      restoreDone.current = true;
      setIsRestoring(false);
      sessionStorage.setItem(config.restoredKey, "true");
      sessionStorage.removeItem(config.pendingKey);
    };

    const scrollToBestEffort = (targetY: number) => {
      if (targetY <= 0) return;
      const maxScroll = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
      window.scrollTo({
        top: Math.min(targetY, maxScroll),
        left: 0,
        behavior: "instant",
      });
    };

    const scrollToSelected = (): boolean => {
      if (!selectedId) return false;
      const element = document.querySelector(`[${config.itemDataAttr}="${selectedId}"]`);
      if (element instanceof HTMLElement) {
        element.scrollIntoView({ block: "center", behavior: "instant" });
        finish();
        return true;
      }
      return false;
    };

    if (isListLoading && listLength === 0) {
      return;
    }

    if (!shouldPaginate) {
      if (scrollToSelected()) return;

      if (scrollY > 0 && !filterMismatch) {
        scrollToBestEffort(scrollY);
        finish();
        return;
      }

      if (listLength > 0 || !isListLoading) {
        finish();
        return;
      }

      const timeout = setTimeout(() => {
        if (restoreDone.current) return;
        scrollToSelected();
        finish();
      }, MAX_RESTORE_MS_NO_PAGINATION);

      return () => clearTimeout(timeout);
    }

    const tryRestore = (): boolean => {
      const contentHeight = document.documentElement.scrollHeight;

      if (scrollY > 0 && contentHeight >= scrollY) {
        window.scrollTo({ top: scrollY, left: 0, behavior: "instant" });
        finish();
        return true;
      }

      if (scrollToSelected()) return true;

      if (scrollY > 0 && contentHeight < scrollY && hasNextPage && !isFetchingNextPage) {
        fetchNextPage();
      }

      return false;
    };

    if (tryRestore()) return;

    const interval = setInterval(() => {
      if (restoreDone.current) {
        clearInterval(interval);
        return;
      }
      if (tryRestore()) clearInterval(interval);
    }, 100);

    const timeout = setTimeout(() => {
      clearInterval(interval);
      if (restoreDone.current) return;
      if (!scrollToSelected()) {
        scrollToBestEffort(scrollY);
      }
      finish();
    }, MAX_RESTORE_MS);

    return () => {
      clearInterval(interval);
      clearTimeout(timeout);
    };
  }, [
    isListRoute,
    config,
    listLength,
    currentPage,
    hasNextPage,
    isFetchingNextPage,
    isListLoading,
    fetchNextPage,
    paginationEnabled,
    filterKey,
  ]);

  return { isRestoring };
}

export function useListScrollOnFilterChange(config: ListScrollSessionConfig, filterKey: string) {
  const filterKeyRef = useRef<string | null>(null);

  useEffect(() => {
    if (filterKeyRef.current === null) {
      filterKeyRef.current = filterKey;
      return;
    }
    if (filterKeyRef.current === filterKey) return;
    filterKeyRef.current = filterKey;

    if (shouldPreserveListScroll(config)) return;

    resetListScrollForFilterChange(config);
  }, [config, filterKey]);
}

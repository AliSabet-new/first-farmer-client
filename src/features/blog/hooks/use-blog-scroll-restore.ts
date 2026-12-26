"use client";

import { useEffect, useLayoutEffect, useRef } from "react";

import {
  blogFeedViewKey,
  clearBlogFeedScrollPending,
  markBlogFeedScrollRestore,
  readBlogFeedScroll,
  saveBlogFeedScroll,
  shouldRestoreBlogFeedScroll,
} from "@/features/blog/blog-scroll-session";

type UseBlogScrollRestoreOptions = {
  viewKey: string;
  enabled?: boolean;
  ready: boolean;
  hasNextPage?: boolean;
  fetchNextPage?: () => unknown;
  isFetchingNextPage?: boolean;
};

const MAX_RESTORE_MS = 8_000;

const currentScrollY = () =>
  window.scrollY || document.documentElement.scrollTop || 0;

const currentBlogFeedViewKey = () => {
  const params = new URLSearchParams(window.location.search);
  return blogFeedViewKey(params.get("tag"), params.get("q"));
};

const scrollToY = (top: number) => {
  window.scrollTo({ top, left: 0, behavior: "instant" });
};

export const useBlogScrollRestore = ({
  viewKey,
  enabled = true,
  ready,
  hasNextPage = false,
  fetchNextPage,
  isFetchingNextPage = false,
}: UseBlogScrollRestoreOptions) => {
  const restoreDone = useRef(false);

  useLayoutEffect(() => {
    if (!enabled) return;

    if (!shouldRestoreBlogFeedScroll(viewKey)) {
      restoreDone.current = true;
      document.body.style.overflow = "";
      return;
    }

    restoreDone.current = false;
    document.body.style.overflow = "hidden";

    const scrollY = readBlogFeedScroll(viewKey) ?? 0;
    if (scrollY > 0) scrollToY(scrollY);
  }, [enabled, viewKey]);

  useEffect(() => {
    if (!enabled) return;

    window.history.scrollRestoration = "manual";

    const save = () => {
      if (window.location.pathname !== "/blog") return;
      if (currentBlogFeedViewKey() !== viewKey) return;
      if (!restoreDone.current && shouldRestoreBlogFeedScroll(viewKey)) return;
      saveBlogFeedScroll(viewKey, currentScrollY());
    };

    let ticking = false;
    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => {
        save();
        ticking = false;
      });
    };

    const onClick = (event: MouseEvent) => {
      const link = (event.target as HTMLElement | null)?.closest("a");
      if (!link?.href) return;

      try {
        const url = new URL(link.href, window.location.origin);
        if (url.origin !== window.location.origin) return;

        const nextKey = blogFeedViewKey(
          url.searchParams.get("tag"),
          url.searchParams.get("q"),
        );
        const leavingBlogList =
          url.pathname !== "/blog" || nextKey !== viewKey;
        if (!leavingBlogList) return;

        if (currentBlogFeedViewKey() !== viewKey) return;
        markBlogFeedScrollRestore(viewKey);
      } catch {
        /* ignore malformed URLs */
      }
    };

    save();
    window.addEventListener("scroll", onScroll, { passive: true });
    document.addEventListener("click", onClick, true);
    window.addEventListener("pagehide", save);

    return () => {
      save();
      window.removeEventListener("scroll", onScroll);
      document.removeEventListener("click", onClick, true);
      window.removeEventListener("pagehide", save);
      window.history.scrollRestoration = "auto";
      document.body.style.overflow = "";
    };
  }, [enabled, viewKey]);

  useEffect(() => {
    if (!enabled) return;
    if (restoreDone.current) return;

    if (!shouldRestoreBlogFeedScroll(viewKey)) {
      restoreDone.current = true;
      document.body.style.overflow = "";
      return;
    }

    if (!ready) return;

    const scrollY = readBlogFeedScroll(viewKey) ?? 0;

    const finish = () => {
      document.body.style.overflow = "";
      restoreDone.current = true;
      clearBlogFeedScrollPending();
    };

    const tryRestore = () => {
      const maxScroll = Math.max(
        0,
        document.documentElement.scrollHeight - window.innerHeight,
      );

      if (scrollY <= 0 || maxScroll + 2 >= scrollY) {
        scrollToY(Math.min(scrollY, maxScroll));
        finish();
        return true;
      }

      if (hasNextPage && !isFetchingNextPage) {
        void fetchNextPage?.();
      }

      scrollToY(maxScroll);
      return false;
    };

    if (tryRestore()) return;

    const interval = window.setInterval(() => {
      if (restoreDone.current) {
        window.clearInterval(interval);
        return;
      }
      if (tryRestore()) window.clearInterval(interval);
    }, 80);

    const timeout = window.setTimeout(() => {
      window.clearInterval(interval);
      if (restoreDone.current) return;
      const maxScroll = Math.max(
        0,
        document.documentElement.scrollHeight - window.innerHeight,
      );
      scrollToY(Math.min(scrollY, maxScroll));
      finish();
    }, MAX_RESTORE_MS);

    return () => {
      window.clearInterval(interval);
      window.clearTimeout(timeout);
    };
  }, [
    enabled,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    ready,
    viewKey,
  ]);
};

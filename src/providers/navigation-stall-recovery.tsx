"use client";

import { useEffect, useRef } from "react";
import { usePathname, useSearchParams } from "next/navigation";

import { getNavigationStallMs } from "@/lib/network-connection";

const HARD_NAV_COOLDOWN_MS = 8_000;
const HARD_NAV_KEY = "ff:nav-hard";

type PendingNav = {
  href: string;
  timer: number;
};

const isModifiedClick = (event: MouseEvent) =>
  event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0;

const resolveSameOriginHref = (anchor: HTMLAnchorElement): string | null => {
  const raw = anchor.getAttribute("href");
  if (!raw || raw.startsWith("#") || raw.startsWith("mailto:") || raw.startsWith("tel:")) {
    return null;
  }
  if (anchor.target && anchor.target !== "_self") return null;
  if (anchor.hasAttribute("download")) return null;

  try {
    const url = new URL(anchor.href, window.location.href);
    if (url.origin !== window.location.origin) return null;
    return `${url.pathname}${url.search}${url.hash}`;
  } catch {
    return null;
  }
};

const currentPath = () => `${window.location.pathname}${window.location.search}`;

const pathOnly = (href: string) => href.split("#")[0] ?? href;

const shouldHardNavigateOnce = (target: string) => {
  try {
    const raw = sessionStorage.getItem(HARD_NAV_KEY);
    const last = raw ? (JSON.parse(raw) as { target?: string; at?: number }) : null;
    const now = Date.now();
    if (
      last?.target === target &&
      typeof last.at === "number" &&
      now - last.at < HARD_NAV_COOLDOWN_MS
    ) {
      return false;
    }
    sessionStorage.setItem(HARD_NAV_KEY, JSON.stringify({ target, at: now }));
    return true;
  } catch {
    return true;
  }
};

const hardNavigate = (href: string) => {
  const target = pathOnly(href);
  if (!shouldHardNavigateOnce(target)) return;
  if (currentPath() === target && document.readyState === "complete") {
    // Soft nav may have updated the URL but left the tree stuck — full reload.
    window.location.reload();
    return;
  }
  window.location.assign(target);
};

const isRscRequest = (input: RequestInfo | URL, init?: RequestInit) => {
  try {
    const request = input instanceof Request ? input : null;
    const headers = request?.headers ?? (init?.headers ? new Headers(init.headers) : null);
    if (headers?.get("RSC") === "1" || headers?.get("Next-Router-State-Tree")) {
      return {
        rsc: true,
        prefetch: headers.get("Next-Router-Prefetch") === "1",
      };
    }

    const url =
      typeof input === "string"
        ? input
        : input instanceof URL
          ? input.href
          : input instanceof Request
            ? input.url
            : "";
    if (url.includes("_rsc=") || url.includes("?_rsc")) {
      return { rsc: true, prefetch: url.includes("prefetch") };
    }
    return { rsc: false, prefetch: false };
  } catch {
    return { rsc: false, prefetch: false };
  }
};

/**
 * Soft App Router navigations can hang forever on very slow networks.
 * Watch same-origin link clicks; if the transition never settles, fall back
 * to a full document navigation (same recovery as a manual refresh).
 */
export const NavigationStallRecovery = () => {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const routeKey = `${pathname}?${searchParams.toString()}`;
  const pendingRef = useRef<PendingNav | null>(null);

  useEffect(() => {
    // A cached/prefetched App Router transition may not issue an RSC fetch
    // after the click. The route change itself means navigation succeeded.
    const pending = pendingRef.current;
    if (!pending) return;
    window.clearTimeout(pending.timer);
    pendingRef.current = null;
  }, [routeKey]);

  useEffect(() => {
    const clearPending = () => {
      if (!pendingRef.current) return;
      window.clearTimeout(pendingRef.current.timer);
      pendingRef.current = null;
    };

    const armPending = (href: string) => {
      clearPending();
      const stallMs = getNavigationStallMs();
      const timer = window.setTimeout(() => {
        const pending = pendingRef.current;
        pendingRef.current = null;
        if (!pending) return;
        // If a soft nav already streamed a loading UI, give it a little more
        // time before forcing a full document navigation.
        const hasLoadingMarker =
          document.querySelector('[aria-busy="true"]') != null ||
          document.querySelector('[aria-label="در حال بارگذاری صفحه اصلی"]') !=
            null;
        if (hasLoadingMarker) {
          const grace = window.setTimeout(() => {
            const still = pendingRef.current;
            pendingRef.current = null;
            if (still?.href === href) hardNavigate(href);
          }, Math.min(2500, stallMs));
          pendingRef.current = { href, timer: grace };
          return;
        }
        hardNavigate(pending.href);
      }, stallMs);
      pendingRef.current = { href, timer };
    };

    const onClick = (event: MouseEvent) => {
      if (event.defaultPrevented || isModifiedClick(event)) return;
      const target = event.target;
      if (!(target instanceof Element)) return;
      const anchor = target.closest("a[href]");
      if (!(anchor instanceof HTMLAnchorElement)) return;

      const href = resolveSameOriginHref(anchor);
      if (!href) return;

      const next = pathOnly(href);
      if (!next || next === currentPath()) return;

      armPending(next);
    };

    const onPageShow = () => clearPending();
    const onPageHide = () => clearPending();

    const originalFetch = window.fetch.bind(window);
    window.fetch = async (input: RequestInfo | URL, init?: RequestInit) => {
      const meta = pendingRef.current ? isRscRequest(input, init) : null;
      const watchingRsc = Boolean(meta?.rsc);
      try {
        const response = await originalFetch(input, init);
        if (watchingRsc && response.ok && !meta?.prefetch) {
          // Soft nav made progress — cancel hard-nav fallback.
          clearPending();
        } else if (watchingRsc && !response.ok && !meta?.prefetch && pendingRef.current) {
          const href = pendingRef.current.href;
          clearPending();
          hardNavigate(href);
        }
        return response;
      } catch (error) {
        if (watchingRsc && !meta?.prefetch && pendingRef.current) {
          const href = pendingRef.current.href;
          clearPending();
          hardNavigate(href);
        }
        throw error;
      }
    };

    document.addEventListener("click", onClick, true);
    window.addEventListener("pageshow", onPageShow);
    window.addEventListener("pagehide", onPageHide);

    return () => {
      clearPending();
      document.removeEventListener("click", onClick, true);
      window.removeEventListener("pageshow", onPageShow);
      window.removeEventListener("pagehide", onPageHide);
      window.fetch = originalFetch;
    };
  }, []);

  return null;
};

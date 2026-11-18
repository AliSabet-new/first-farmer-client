"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname, useSearchParams } from "next/navigation";

import { Z_INDEX } from "@/constants";
import { cn } from "@/lib/utils";

const isModifiedClick = (event: MouseEvent) =>
  event.metaKey ||
  event.ctrlKey ||
  event.shiftKey ||
  event.altKey ||
  event.button !== 0;

const resolveSameOriginHref = (anchor: HTMLAnchorElement): string | null => {
  const raw = anchor.getAttribute("href");
  if (
    !raw ||
    raw.startsWith("#") ||
    raw.startsWith("mailto:") ||
    raw.startsWith("tel:")
  ) {
    return null;
  }
  if (anchor.target && anchor.target !== "_self") return null;
  if (anchor.hasAttribute("download")) return null;

  try {
    const url = new URL(anchor.href, window.location.href);
    if (url.origin !== window.location.origin) return null;
    return `${url.pathname}${url.search}`;
  } catch {
    return null;
  }
};

const currentPath = () =>
  `${window.location.pathname}${window.location.search}`;

/**
 * Thin top bar while an App Router soft navigation is in flight.
 * Gives immediate tap feedback when prefetch is incomplete on slow nets.
 */
export const NavigationPendingIndicator = () => {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [pending, setPending] = useState(false);
  const clearTimer = useRef<number | null>(null);

  useEffect(() => {
    setPending(false);
    if (clearTimer.current != null) {
      window.clearTimeout(clearTimer.current);
      clearTimer.current = null;
    }
  }, [pathname, searchParams]);

  useEffect(() => {
    const onClick = (event: MouseEvent) => {
      if (event.defaultPrevented || isModifiedClick(event)) return;
      const target = event.target;
      if (!(target instanceof Element)) return;
      const anchor = target.closest("a[href]");
      if (!(anchor instanceof HTMLAnchorElement)) return;

      const href = resolveSameOriginHref(anchor);
      if (!href || href === currentPath()) return;

      setPending(true);
      if (clearTimer.current != null) window.clearTimeout(clearTimer.current);
      // Safety: never leave the bar stuck if the soft nav never settles.
      clearTimer.current = window.setTimeout(() => setPending(false), 12_000);
    };

    document.addEventListener("click", onClick, true);
    return () => {
      document.removeEventListener("click", onClick, true);
      if (clearTimer.current != null) window.clearTimeout(clearTimer.current);
    };
  }, []);

  return (
    <div
      aria-hidden
      className={cn(
        "pointer-events-none fixed inset-x-0 top-0 h-0.5 overflow-hidden transition-opacity duration-150",
        pending ? "opacity-100" : "opacity-0",
      )}
      style={{ zIndex: Z_INDEX.appHeader + 1 }}
    >
      <div className="nav-pending-bar h-full rounded-full bg-primary" />
    </div>
  );
};

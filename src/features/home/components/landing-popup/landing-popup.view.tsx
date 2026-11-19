"use client";

import { useEffect, useRef, useState } from "react";

import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { useIsAuthenticated } from "@/hooks/use-is-authenticated";
import { navigateToProtectedRoute } from "@/lib/auth-navigation";
import {
  getLandingLiteMode,
  shouldDeferLandingSecondaryWork,
} from "@/lib/network-connection";

import { useLandingPopups, type LandingPopup as LandingPopupItem } from "@/features/home/components/landing-popup/api/use-landing-popups.api";
import { compilePopupCss } from "@/features/home/components/landing-popup/compile-popup-css";
import { PopupHtml } from "@/features/home/components/landing-popup/popup-html.view";

const STORAGE_KEY = "ff_landing_popup_shows_v1";

const readCounts = (): Record<string, number> => {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    const parsed = raw ? (JSON.parse(raw) as Record<string, unknown>) : {};
    const counts: Record<string, number> = {};
    for (const [id, value] of Object.entries(parsed)) {
      const count = Number(value);
      if (Number.isFinite(count) && count > 0) counts[id] = count;
    }
    return counts;
  } catch {
    return {};
  }
};

const recordShow = (id: string) => {
  const counts = readCounts();
  counts[id] = (counts[id] ?? 0) + 1;
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(counts));
};

const pickPopup = (items: LandingPopupItem[], isAuthenticated: boolean) => {
  const counts = readCounts();
  return (
    [...items]
      .sort((a, b) => a.sortOrder - b.sortOrder || a.id.localeCompare(b.id))
      .find((item) => {
        if (item.audience === "authenticated" && !isAuthenticated) return false;
        return (counts[item.id] ?? 0) < item.maxShows;
      }) ?? null
  );
};

const openLink = (href: string) => {
  if (/^(https?:|mailto:|tel:)/i.test(href)) {
    window.location.assign(href);
    return;
  }
  if (href.startsWith("#")) return;
  navigateToProtectedRoute(href);
};

export const LandingPopup = ({
  initialData,
}: {
  initialData?: LandingPopupItem[];
}) => {
  const isAuthenticated = useIsAuthenticated();
  const lite = getLandingLiteMode();
  const [fetchReady, setFetchReady] = useState(
    !lite && Boolean(initialData?.length),
  );
  const { data: items = [] } = useLandingPopups(initialData, {
    enabled: !lite && fetchReady,
  });
  const [popup, setPopup] = useState<LandingPopupItem | null>(null);
  const [open, setOpen] = useState(false);
  const [htmlCss, setHtmlCss] = useState("");
  const recordedRef = useRef<string | null>(null);

  useEffect(() => {
    if (lite || fetchReady) return;

    let idleId: number | undefined;
    // After first paint — never compete with LCP banner on hydrate.
    const delayMs = shouldDeferLandingSecondaryWork() ? 4500 : 1800;
    const timeoutId = window.setTimeout(() => setFetchReady(true), delayMs);
    if (
      !shouldDeferLandingSecondaryWork() &&
      typeof window.requestIdleCallback === "function"
    ) {
      idleId = window.requestIdleCallback(() => setFetchReady(true), {
        timeout: delayMs + 1000,
      });
    }

    return () => {
      window.clearTimeout(timeoutId);
      if (
        idleId != null &&
        typeof window.cancelIdleCallback === "function"
      ) {
        window.cancelIdleCallback(idleId);
      }
    };
  }, [fetchReady, lite]);

  useEffect(() => {
    if (lite) return;
    const next = pickPopup(items, isAuthenticated);
    setPopup((current) => (current?.id === next?.id ? current : next));
  }, [items, isAuthenticated, lite]);

  useEffect(() => {
    setOpen(false);
    recordedRef.current = null;
  }, [popup?.id]);

  useEffect(() => {
    if (!popup) return;

    const timer = window.setTimeout(() => {
      if (recordedRef.current === popup.id) return;
      recordedRef.current = popup.id;
      recordShow(popup.id);
      setOpen(true);
    }, popup.delaySeconds * 1000);

    return () => window.clearTimeout(timer);
  }, [popup]);

  useEffect(() => {
    setHtmlCss(popup?.htmlCss ?? "");
    if (!popup?.html || popup.htmlCss) return;

    let cancelled = false;
    compilePopupCss(popup.html)
      .then((css) => {
        if (!cancelled) setHtmlCss(css);
      })
      .catch(() => undefined);

    return () => {
      cancelled = true;
    };
  }, [popup]);

  useEffect(() => {
    if (!open || !popup || popup.visibleSeconds <= 0) return;
    const timer = window.setTimeout(() => setOpen(false), popup.visibleSeconds * 1000);
    return () => window.clearTimeout(timer);
  }, [open, popup]);

  if (lite || !popup) return null;

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent
        showCloseButton
        className="w-[min(92vw,420px)] gap-0 overflow-hidden border-0 bg-transparent p-0 shadow-none sm:max-w-[420px] [&_[data-slot=dialog-close]]:rounded-full [&_[data-slot=dialog-close]]:bg-black/70 [&_[data-slot=dialog-close]]:p-1 [&_[data-slot=dialog-close]]:text-white [&_[data-slot=dialog-close]]:opacity-100"
      >
        <DialogTitle className="sr-only">{popup.title}</DialogTitle>
        <DialogDescription className="sr-only">پیشنهاد صفحه اصلی</DialogDescription>
        <div className="flex flex-col gap-2">
          {popup.imageUrl ? (
            popup.linkUrl && !popup.html ? (
              <button type="button" className="block w-full" onClick={() => openLink(popup.linkUrl!)}>
                <img src={popup.imageUrl} alt={popup.title} decoding="async" fetchPriority="low" className="max-h-[78dvh] w-full rounded-2xl object-contain" />
              </button>
            ) : (
              <img
                src={popup.imageUrl}
                alt={popup.title}
                decoding="async"
                fetchPriority="low"
                className={popup.html ? "max-h-[40dvh] w-full rounded-2xl object-contain" : "max-h-[78dvh] w-full rounded-2xl object-contain"}
              />
            )
          ) : null}
          {popup.html ? (
            <div
              onClick={(event) => {
                const anchor = (event.target as HTMLElement).closest("a");
                if (anchor) {
                  const href = anchor.getAttribute("href");
                  if (!href || href.startsWith("#")) return;
                  event.preventDefault();
                  openLink(href);
                  return;
                }
                if ((event.target as HTMLElement).closest("button")) return;
                if (popup.linkUrl) openLink(popup.linkUrl);
              }}
            >
              <PopupHtml html={popup.html} css={htmlCss} />
            </div>
          ) : null}
        </div>
      </DialogContent>
    </Dialog>
  );
};

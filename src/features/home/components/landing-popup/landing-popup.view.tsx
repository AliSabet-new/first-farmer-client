"use client";

import { useEffect, useRef, useState } from "react";

import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { navigateToProtectedRoute } from "@/lib/auth-navigation";

import { useLandingPopups, type LandingPopup } from "@/features/home/components/landing-popup/api/use-landing-popups.api";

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

const pickPopup = (items: LandingPopup[]) => {
  const counts = readCounts();
  return (
    [...items]
      .sort((a, b) => a.sortOrder - b.sortOrder || a.id.localeCompare(b.id))
      .find((item) => (counts[item.id] ?? 0) < item.maxShows) ?? null
  );
};

const openLink = (href: string) => {
  if (/^https?:\/\//i.test(href)) {
    window.location.assign(href);
    return;
  }
  navigateToProtectedRoute(href);
};

export const LandingPopup = () => {
  const { data: items = [] } = useLandingPopups();
  const [popup, setPopup] = useState<LandingPopup | null>(null);
  const [open, setOpen] = useState(false);
  const recordedRef = useRef<string | null>(null);

  useEffect(() => {
    const next = pickPopup(items);
    setPopup(next);
    setOpen(false);
    recordedRef.current = null;
  }, [items]);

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
    if (!open || !popup || popup.visibleSeconds <= 0) return;
    const timer = window.setTimeout(() => setOpen(false), popup.visibleSeconds * 1000);
    return () => window.clearTimeout(timer);
  }, [open, popup]);

  if (!popup) return null;

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent
        showCloseButton
        className="w-[min(92vw,420px)] gap-0 overflow-hidden border-0 bg-transparent p-0 shadow-none sm:max-w-[420px] [&_[data-slot=dialog-close]]:rounded-full [&_[data-slot=dialog-close]]:bg-black/70 [&_[data-slot=dialog-close]]:p-1 [&_[data-slot=dialog-close]]:text-white [&_[data-slot=dialog-close]]:opacity-100"
      >
        <DialogTitle className="sr-only">{popup.title}</DialogTitle>
        <DialogDescription className="sr-only">پیشنهاد صفحه اصلی</DialogDescription>
        {popup.linkUrl ? (
          <button type="button" className="block w-full" onClick={() => openLink(popup.linkUrl!)}>
            <img src={popup.imageUrl} alt={popup.title} className="max-h-[78dvh] w-full rounded-2xl object-contain" />
          </button>
        ) : (
          <img src={popup.imageUrl} alt={popup.title} className="max-h-[78dvh] w-full rounded-2xl object-contain" />
        )}
      </DialogContent>
    </Dialog>
  );
};

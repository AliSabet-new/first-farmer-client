import type { CompareOfferSummary } from "@/features/compare/api/compare.types";

const RECENT_KEY = "ak.compare.recent";
const COMPARE_KEY = "ak.compare.selection";
const WATCH_KEY = "ak.compare.watchlist.local";

export type RecentCommodity = {
  trackedItemId: number;
  name: string;
  unit?: string | null;
  at: number;
};

export function readRecentCommodities(): RecentCommodity[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(RECENT_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as RecentCommodity[];
    return Array.isArray(parsed) ? parsed.slice(0, 12) : [];
  } catch {
    return [];
  }
}

export function pushRecentCommodity(item: Omit<RecentCommodity, "at">) {
  if (typeof window === "undefined") return;
  const next = [
    { ...item, at: Date.now() },
    ...readRecentCommodities().filter(
      (r) => r.trackedItemId !== item.trackedItemId,
    ),
  ].slice(0, 12);
  localStorage.setItem(RECENT_KEY, JSON.stringify(next));
}

export function clearRecentCommodities() {
  if (typeof window === "undefined") return;
  localStorage.removeItem(RECENT_KEY);
}

export type CompareSelectionItem = CompareOfferSummary;

export function readCompareSelection(): CompareSelectionItem[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(COMPARE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as CompareSelectionItem[];
    return Array.isArray(parsed) ? parsed.slice(0, 3) : [];
  } catch {
    return [];
  }
}

export function writeCompareSelection(items: CompareSelectionItem[]) {
  if (typeof window === "undefined") return;
  localStorage.setItem(COMPARE_KEY, JSON.stringify(items.slice(0, 3)));
}

export function toggleCompareSelection(
  item: CompareSelectionItem,
): CompareSelectionItem[] {
  const current = readCompareSelection();
  const exists = current.some(
    (c) => c.sourceType === item.sourceType && c.id === item.id,
  );
  const next = exists
    ? current.filter(
        (c) => !(c.sourceType === item.sourceType && c.id === item.id),
      )
    : [...current, item].slice(-3);
  writeCompareSelection(next);
  return next;
}

export type LocalWatchItem = {
  trackedItemId: number;
  commodityId: number;
  name: string;
  unit?: string | null;
  notifyEnabled?: boolean;
  at: number;
};

export function readLocalWatchlist(): LocalWatchItem[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(WATCH_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as LocalWatchItem[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function writeLocalWatchlist(items: LocalWatchItem[]) {
  if (typeof window === "undefined") return;
  localStorage.setItem(WATCH_KEY, JSON.stringify(items.slice(0, 50)));
}

export function toggleLocalWatch(
  item: Omit<LocalWatchItem, "at">,
): LocalWatchItem[] {
  const current = readLocalWatchlist();
  const exists = current.some((w) => w.trackedItemId === item.trackedItemId);
  const next = exists
    ? current.filter((w) => w.trackedItemId !== item.trackedItemId)
    : [{ ...item, at: Date.now() }, ...current];
  writeLocalWatchlist(next);
  return next;
}


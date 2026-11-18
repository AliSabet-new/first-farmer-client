import { useQuery } from "@tanstack/react-query";

import { STORAGE_URL } from "@/constants";
import { landingGet, withLandingCache } from "@/features/home/landing-query";

export type LandingPopup = {
  id: string;
  title: string;
  imageUrl: string | null;
  html: string | null;
  htmlCss: string | null;
  linkUrl: string | null;
  delaySeconds: number;
  visibleSeconds: number;
  maxShows: number;
  sortOrder: number;
  audience: "public" | "authenticated";
};

export type LandingPopupApiItem = {
  id?: string | number;
  title?: string | null;
  imagePath?: string | null;
  html?: string | null;
  htmlCss?: string | null;
  linkUrl?: string | null;
  delaySeconds?: number;
  visibleSeconds?: number;
  maxShows?: number;
  sortOrder?: number;
  audience?: string | null;
};

const resolveImageUrl = (value?: string | null): string | null => {
  if (!value?.trim()) return null;
  if (value.startsWith("http://") || value.startsWith("https://")) return value;
  if (!STORAGE_URL) return value;
  return `${STORAGE_URL}${value.startsWith("/") ? value : `/${value}`}`;
};

const clamp = (value: number, min: number, max: number, fallback: number) => {
  if (!Number.isFinite(value)) return fallback;
  return Math.min(max, Math.max(min, Math.round(value)));
};

export const normalizeLandingPopups = (
  rawItems: LandingPopupApiItem[] | undefined,
): LandingPopup[] =>
  (rawItems ?? []).reduce<LandingPopup[]>((items, item, index) => {
    const imageUrl = resolveImageUrl(item.imagePath);
    const html = item.html?.trim() || null;
    if (!imageUrl && !html) return items;

    items.push({
      id: item.id != null ? String(item.id) : `landing-popup-${index + 1}`,
      title: item.title?.trim() || "پاپ‌آپ",
      imageUrl,
      html,
      htmlCss: item.htmlCss?.trim() || null,
      linkUrl: item.linkUrl?.trim() || null,
      delaySeconds: clamp(Number(item.delaySeconds), 0, 300, 1),
      visibleSeconds: clamp(Number(item.visibleSeconds), 0, 300, 0),
      maxShows: clamp(Number(item.maxShows), 1, 100, 1),
      sortOrder: Number(item.sortOrder) || 0,
      audience: item.audience === "authenticated" ? "authenticated" : "public",
    });

    return items;
  }, []);

export const fetchLandingPopups = async () => {
  const response = await landingGet<{ data?: { items?: LandingPopupApiItem[] } }>(
    "/landing/popups",
  );

  return normalizeLandingPopups(response?.data?.items);
};

export const useLandingPopups = (
  initialData?: LandingPopup[],
  options?: { enabled?: boolean },
) => {
  return useQuery({
    queryKey: ["landing", "popups"],
    queryFn: fetchLandingPopups,
    ...withLandingCache(initialData),
    enabled: options?.enabled ?? true,
  });
};

import { useQuery } from "@tanstack/react-query";

import { API_URL, STORAGE_URL } from "@/constants";
import { apiRequest } from "@/lib/api-request";

import type {
  LandingPromoBannerApiItem,
  LandingPromoBannerItem,
  LandingPromoBannersApiResponse,
} from "@/features/home/components/landing-promo-banners/api/landing-promo-banners.types";

const resolveImageUrl = (value?: string): string | null => {
  if (!value?.trim()) return null;

  if (value.startsWith("http://") || value.startsWith("https://")) {
    return value;
  }

  if (!STORAGE_URL) return value;

  return `${STORAGE_URL}${value.startsWith("/") ? value : `/${value}`}`;
};

const normalizePromoBanners = (items: LandingPromoBannerApiItem[]): LandingPromoBannerItem[] => {
  return items.reduce<LandingPromoBannerItem[]>((accumulator, item, index) => {
    const imageUrl = resolveImageUrl(item.imagePath);
    const contentLines = item.contentLines?.map((line) => line.trim()).filter(Boolean) ?? [];

    if (!imageUrl || contentLines.length === 0) return accumulator;

    accumulator.push({
      id:
        typeof item.id === "string" || typeof item.id === "number"
          ? String(item.id)
          : `landing-promo-banner-${index + 1}`,
      imageUrl,
      badgeLabel: item.badgeLabel?.trim() || "همراه شو",
      contentLines,
      highlightText: item.highlightText?.trim() || null,
      href: item.linkUrl?.trim() || null,
      ctaLabel: item.ctaLabel?.trim() || null,
      alt: contentLines[0] ?? "بنر دعوت",
    });

    return accumulator;
  }, []);
};

export const useLandingPromoBanners = () => {
  return useQuery({
    queryKey: ["landing", "promo-banners"],
    queryFn: async () => {
      if (!API_URL) return [] as LandingPromoBannerItem[];

      const response = await apiRequest<undefined, LandingPromoBannersApiResponse>(
        `${API_URL}/landing/promo-banners`,
        "GET",
      );

      return normalizePromoBanners(response.data?.items ?? []);
    },
  });
};

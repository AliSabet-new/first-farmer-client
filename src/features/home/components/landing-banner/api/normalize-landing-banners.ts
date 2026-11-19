import { STORAGE_URL } from "@/constants";

import type {
  LandingBannerApiItem,
  LandingBannerItem,
} from "@/features/home/components/landing-banner/api/landing-banner.types";

const resolveImageUrl = (value?: string): string | null => {
  if (!value?.trim()) return null;

  if (value.startsWith("http://") || value.startsWith("https://")) {
    return value;
  }

  if (!STORAGE_URL) return value;

  return `${STORAGE_URL}${value.startsWith("/") ? value : `/${value}`}`;
};

export const normalizeLandingBanners = (
  items: LandingBannerApiItem[],
): LandingBannerItem[] => {
  return items.reduce<LandingBannerItem[]>((accumulator, item, index) => {
    const imageUrl = resolveImageUrl(
      item.imagePath ??
        item.image ??
        item.img ??
        item.image_url ??
        item.banner ??
        item.url,
    );

    if (!imageUrl) return accumulator;

    accumulator.push({
      id:
        typeof item.id === "string" || typeof item.id === "number"
          ? String(item.id)
          : `landing-banner-${index + 1}`,
      imageUrl,
      href:
        typeof item.linkUrl === "string"
          ? item.linkUrl
          : typeof item.link === "string"
            ? item.link
            : item.href,
      alt:
        typeof item.title === "string"
          ? item.title
          : typeof item.alt === "string"
            ? item.alt
            : "بنر اول کشاورز",
    });

    return accumulator;
  }, []);
};

import { useQuery } from "@tanstack/react-query";

import { API_URL, STORAGE_URL } from "@/constants";
import { apiRequest } from "@/lib/api-request";

import type {
  LandingMapPromoApiItem,
  LandingMapPromoApiResponse,
  LandingMapPromoItem,
} from "@/features/home/components/landing-map-promo/api/landing-map-promo.types";

const resolveMediaUrl = (value?: string | null): string | null => {
  if (!value?.trim()) return null;

  if (value.startsWith("http://") || value.startsWith("https://")) {
    return value;
  }

  if (!STORAGE_URL) return value;

  return `${STORAGE_URL}${value.startsWith("/") ? value : `/${value}`}`;
};

const normalizeItem = (
  item: LandingMapPromoApiItem | null,
): LandingMapPromoItem | null => {
  if (!item) return null;

  const imageUrl = resolveMediaUrl(item.imagePath);
  if (!imageUrl) return null;

  return {
    imageUrl,
    href: item.linkUrl?.trim() || "/map",
    ctaLabel: item.ctaLabel?.trim() || "مشاهده محصولات روی نقشه",
    badgeLabel: item.badgeLabel?.trim() || null,
    alt: "نقشه محصولات",
  };
};

export const useLandingMapPromo = () => {
  return useQuery({
    queryKey: ["landing", "map-promo"],
    queryFn: async () => {
      if (!API_URL) return null;

      const response = await apiRequest<undefined, LandingMapPromoApiResponse>(
        `${API_URL}/landing/map-promo`,
        "GET",
      );

      return normalizeItem(response.data?.item ?? null);
    },
  });
};

import { useQuery } from "@tanstack/react-query";

import { API_URL, STORAGE_URL } from "@/constants";
import { apiRequest } from "@/lib/api-request";
import { formatCurrency } from "@/lib/format-currency";

import type {
  LandingAdApiItem,
  LandingAdItem,
  LandingAdsApiResponse,
} from "@/features/home/components/landing-ads/api/landing-ads.types";

const resolveMediaUrl = (value?: string | null): string | null => {
  if (!value?.trim()) return null;

  if (value.startsWith("http://") || value.startsWith("https://")) {
    return value;
  }

  if (!STORAGE_URL) return value;

  return `${STORAGE_URL}${value.startsWith("/") ? value : `/${value}`}`;
};

const normalizeItem = (item: LandingAdApiItem): LandingAdItem | null => {
  const coverImageUrl = resolveMediaUrl(item.coverImage);
  if (!coverImageUrl) return null;

  const price = item.price != null ? Number(item.price) : 0;
  const isNegotiable = Boolean(item.isNegotiable);
  const hasPrice = !isNegotiable && Number.isFinite(price) && price > 0;
  const discountPercent =
    item.discount != null && Number(item.discount) > 0 ? Number(item.discount) : null;
  const isShop = item.categoryName === "فروشگاه";

  const discountedPrice =
    hasPrice && discountPercent != null ? Math.round(price * (1 - discountPercent / 100)) : null;

  return {
    id: item.id,
    title: item.title?.trim() || "آگهی",
    coverImageUrl,
    hasVideo: item.hasVideo ?? false,
    cityName: item.cityName ?? item.locationLabel,
    priceLabel: hasPrice ? formatCurrency(price) : null,
    discountedPriceLabel: discountedPrice != null ? formatCurrency(discountedPrice) : null,
    isNegotiable: isNegotiable || (!hasPrice && !isShop),
    isShopInquiry: !hasPrice && isShop && !isNegotiable,
    discountPercent,
    categoryName: item.categoryName,
    publishedAt: item.publishedAt ?? item.createdAt ?? null,
    promotionTier: item.promotionTier ?? null,
    promotionBadgeLabel: item.promotionBadgeLabel ?? null,
    promotionUntil: item.promotionUntil ?? null,
    promotionIsQuickSale: item.promotionIsQuickSale ?? item.promotionTier === 3,
  };
};

export const useLandingAds = () => {
  return useQuery({
    queryKey: ["landing", "ads"],
    queryFn: async () => {
      if (!API_URL) return [] as LandingAdItem[];

      const response = await apiRequest<undefined, LandingAdsApiResponse>(
        `${API_URL}/landing/ads`,
        "GET",
      );

      return (response.data?.items ?? [])
        .map(normalizeItem)
        .filter((item): item is LandingAdItem => item != null)
        .slice(0, 8);
    },
  });
};

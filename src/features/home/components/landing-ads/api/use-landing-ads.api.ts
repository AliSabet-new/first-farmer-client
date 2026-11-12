import { useQuery } from "@tanstack/react-query";

import { landingGet, withLandingCache } from "@/features/home/landing-query";
import { formatCurrency } from "@/lib/format-currency";
import { resolveAdCoverUrl } from "@/features/ads/api/listing-media.utils";

import type {
  LandingAdApiItem,
  LandingAdItem,
  LandingAdsApiResponse,
} from "@/features/home/components/landing-ads/api/landing-ads.types";

export const normalizeLandingAdItem = (item: LandingAdApiItem): LandingAdItem => {
  const coverImageUrl = resolveAdCoverUrl(item.coverImage);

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
    publishedAt: item.publishedAt ?? null,
    createdAt: item.createdAt ?? null,
  };
};

export const normalizeLandingAds = (items: LandingAdApiItem[] | undefined) =>
  (items ?? []).map(normalizeLandingAdItem).slice(0, 8);

export const fetchLandingAds = async () => {
  const response = await landingGet<LandingAdsApiResponse>("/landing/ads");
  return normalizeLandingAds(response?.data?.items);
};

export const useLandingAds = (initialData?: LandingAdItem[]) => {
  return useQuery({
    queryKey: ["landing", "ads"],
    queryFn: fetchLandingAds,
    ...withLandingCache(initialData),
  });
};

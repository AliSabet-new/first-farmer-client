import { formatCurrency } from "@/lib/format-currency";

import { resolveListingMediaUrl, resolveAdCoverUrl } from "@/features/ads/api/listing-media.utils";
import type {
  ClassifiedFeedApiItem,
  ClassifiedFeedFilters,
  ClassifiedFeedItem,
} from "@/features/ads/api/classified-feed.types";

export const normalizeClassifiedFeedItem = (item: ClassifiedFeedApiItem): ClassifiedFeedItem => {
  const coverImageUrl = resolveAdCoverUrl(item.coverImage);
  const price = item.price != null ? Number(item.price) : 0;
  const isNegotiable = Boolean(item.isNegotiable);
  const hasPrice = !isNegotiable && Number.isFinite(price) && price > 0;
  const discountPercent =
    item.promotionDiscountPercent != null && item.promotionDiscountPercent > 0
      ? item.promotionDiscountPercent
      : item.discount != null && Number(item.discount) > 0
        ? Number(item.discount)
        : null;
  const isShop = item.categoryName === "فروشگاه";
  const discountedPrice =
    hasPrice && discountPercent != null ? Math.round(price * (1 - discountPercent / 100)) : null;

  return {
    id: item.id,
    title: item.title?.trim() || "آگهی",
    coverImageUrl,
    hasVideo: item.hasVideo ?? false,
    imageCount: item.imageCount ?? 0,
    cityName: item.cityName ?? item.locationLabel,
    provinceName: item.provinceName,
    priceLabel: hasPrice ? formatCurrency(price) : null,
    discountedPriceLabel: discountedPrice != null ? formatCurrency(discountedPrice) : null,
    isNegotiable: isNegotiable || (!hasPrice && !isShop),
    isShopInquiry: !hasPrice && isShop && !isNegotiable,
    discountPercent,
    categoryId: item.categoryId ?? null,
    categoryName: item.categoryName,
    listingType: item.listingType ?? null,
    publishedAt: item.publishedAt,
    createdAt: item.createdAt ?? null,
    isListingExpired: Boolean(item.isExpired),
    promotionTier: item.promotionTier ?? null,
    promotionBadgeLabel: item.promotionBadgeLabel ?? null,
    promotionUntil: item.promotionUntil ?? null,
    promotionIsQuickSale: item.promotionIsQuickSale ?? item.promotionTier === 3,
    priceValue: hasPrice ? price : null,
    sellerBadges: item.sellerBadges ?? [],
  };
};

export const buildClassifiedFeedQuery = (filters: ClassifiedFeedFilters, page: number, limit = 20) => {
  const params = new URLSearchParams();
  params.set("page", String(page));
  params.set("limit", String(limit));
  params.set("sort", "newest");

  if (filters.search?.trim()) params.set("search", filters.search.trim());
  if (filters.categoryId) params.set("categoryId", String(filters.categoryId));
  if (filters.listingType) params.set("listingType", filters.listingType);
  if (filters.provinceId) params.set("provinceId", String(filters.provinceId));
  if (filters.cityId) params.set("cityId", String(filters.cityId));
  if (filters.publishedWithin) params.set("publishedWithin", filters.publishedWithin);
  if (filters.promotion === "quick_sale") params.set("promotion", "quick_sale");
  if (filters.userId) params.set("userId", String(filters.userId));

  return params.toString();
};

export const filterByPriceRange = (
  items: ClassifiedFeedItem[],
  priceMin?: number | null,
  priceMax?: number | null,
) => {
  if (priceMin == null && priceMax == null) return items;

  const min = priceMin ?? 0;
  const max = priceMax ?? Number.POSITIVE_INFINITY;

  return items.filter((item) => {
    if (item.priceValue == null) return false;
    return item.priceValue >= min && item.priceValue <= max;
  });
};

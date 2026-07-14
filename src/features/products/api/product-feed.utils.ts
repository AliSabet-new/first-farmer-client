import { formatCurrency } from "@/lib/format-currency";

import { resolveListingMediaUrl } from "@/features/ads/api/listing-media.utils";
import type {
  ProductFeedApiItem,
  ProductFeedFilters,
  ProductFeedItem,
} from "@/features/products/api/product-feed.types";
import { getProcessStatusDisplayLabel } from "@/features/products/utils/process-status";

export const formatProductWeight = (weight: string | null | undefined) => {
  if (weight == null || weight === "") return { label: null, unit: null };

  const numValue = Number(weight);
  if (!Number.isFinite(numValue) || numValue <= 0) {
    return { label: null, unit: null };
  }

  if (numValue < 1 && numValue % 1 !== 0) {
    return {
      label: formatCurrency(Math.round(numValue * 1000)),
      unit: "کیلوگرم",
    };
  }

  return {
    label: formatCurrency(numValue),
    unit: "تن",
  };
};

export const normalizeProductFeedItem = (item: ProductFeedApiItem): ProductFeedItem | null => {
  const coverImageUrl = resolveListingMediaUrl(item.coverImage);
  if (!coverImageUrl) return null;

  const price = item.price != null ? Number(item.price) : 0;
  const isNegotiable = Boolean(item.isNegotiable);
  const hasPrice = !isNegotiable && Number.isFinite(price) && price > 0;
  const discountPercent =
    item.promotionDiscountPercent != null && item.promotionDiscountPercent > 0
      ? item.promotionDiscountPercent
      : item.discount != null && Number(item.discount) > 0
        ? Number(item.discount)
        : null;
  const discountedPrice =
    hasPrice && discountPercent != null ? Math.round(price * (1 - discountPercent / 100)) : null;
  const { label: weightLabel, unit: weightUnit } = formatProductWeight(item.weight);

  return {
    id: item.id,
    title: item.title?.trim() || "محصول",
    coverImageUrl,
    hasVideo: item.hasVideo ?? false,
    imageCount: item.imageCount ?? 0,
    cityName: item.cityName ?? item.locationLabel,
    provinceName: item.provinceName,
    weightLabel,
    weightUnit,
    priceLabel: hasPrice ? formatCurrency(price) : null,
    discountedPriceLabel: discountedPrice != null ? formatCurrency(discountedPrice) : null,
    isNegotiable,
    discountPercent,
    categoryName: item.categoryName,
    publishedAt: item.publishedAt,
    promotionTier: item.promotionTier ?? null,
    promotionBadgeLabel: item.promotionBadgeLabel ?? null,
    promotionUntil: item.promotionUntil ?? null,
    promotionIsQuickSale: item.promotionIsQuickSale ?? item.promotionTier === 3,
    priceValue: hasPrice ? price : null,
    createdAt: item.createdAt ?? null,
    processStatus: item.processStatus ?? null,
    processStatusLabel: getProcessStatusDisplayLabel(item.processStatus),
  };
};

export const buildProductFeedQuery = (filters: ProductFeedFilters, page: number, limit = 20) => {
  const params = new URLSearchParams();
  params.set("page", String(page));
  params.set("limit", String(limit));
  params.set("sort", "newest");

  if (filters.search?.trim()) params.set("search", filters.search.trim());
  if (filters.categoryId) params.set("categoryId", String(filters.categoryId));
  if (filters.provinceId) params.set("provinceId", String(filters.provinceId));
  if (filters.cityId) params.set("cityId", String(filters.cityId));
  if (filters.publishedWithin) params.set("publishedWithin", filters.publishedWithin);
  if (filters.promotion === "quick_sale") params.set("promotion", "quick_sale");
  if (filters.hasLocation) params.set("hasLocation", "1");
  if (filters.userId) params.set("userId", String(filters.userId));

  return params.toString();
};

export const filterProductsByPriceRange = (
  items: ProductFeedItem[],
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

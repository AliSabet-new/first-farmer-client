import { formatCurrency, formatDecimalAmount } from "@/lib/format-currency";

import { resolveProductCoverUrl } from "@/features/ads/api/listing-media.utils";
import type {
  ProductFeedApiItem,
  ProductFeedFilters,
  ProductFeedItem,
} from "@/features/products/api/product-feed.types";
import { getProductProcessStatusDisplay } from "@/features/products/utils/product-process-status-display";

export const formatProductWeight = (
  weight: string | null | undefined,
  weightUnit?: string | null,
) => {
  if (weight == null || weight === "") return { label: null, unit: null };

  const numValue = Number(weight);
  if (!Number.isFinite(numValue) || numValue <= 0) {
    return { label: null, unit: null };
  }

  const unitKey = String(weightUnit ?? "KG").trim().toUpperCase();
  const unitLabels: Record<string, string> = {
    KG: "کیلوگرم",
    TON: "تن",
    GRAM: "گرم",
    PACK: "بسته",
    COUNT: "عدد",
  };

  return {
    label: formatDecimalAmount(numValue, 3),
    unit: unitLabels[unitKey] ?? "کیلوگرم",
  };
};

export const normalizeProductFeedItem = (item: ProductFeedApiItem): ProductFeedItem => {
  const coverImageUrl = resolveProductCoverUrl(item.coverImage);
  const price = item.price != null ? Number(item.price) : 0;
  const isNegotiable = Boolean(item.isNegotiable);
  const hasPrice = !isNegotiable && Number.isFinite(price) && price > 0;
  const discountPercent =
    item.promotionDiscountPercent != null && item.promotionDiscountPercent > 0
      ? item.promotionDiscountPercent
      : !item.promotionIsSpecialSale &&
          item.discount != null &&
          Number(item.discount) > 0
        ? Number(item.discount)
        : null;
  const discountedPrice =
    hasPrice && discountPercent != null ? Math.round(price * (1 - discountPercent / 100)) : null;
  const { label: weightLabel, unit: weightUnit } = formatProductWeight(
    item.weight,
    item.weightUnit,
  );
  const statusDisplay = getProductProcessStatusDisplay({
    processStatus: item.processStatus,
    harvestedAt: item.harvestedAt,
    publishedAt: item.publishedAt,
    createdAt: item.createdAt,
    preSaleDays: item.preSaleDays,
  });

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
    categoryId: item.categoryId ?? null,
    categoryName: item.categoryName,
    publishedAt: item.publishedAt,
    promotionTier: item.promotionTier ?? null,
    promotionBadgeLabel: item.promotionBadgeLabel ?? null,
    promotionUntil: item.promotionUntil ?? null,
    promotionIsQuickSale: item.promotionIsQuickSale ?? item.promotionTier === 3,
    priceValue: hasPrice ? price : null,
    createdAt: item.createdAt ?? null,
    processStatus: item.processStatus ?? null,
    processStatusLabel: statusDisplay.showOnCard ? statusDisplay.primaryText : null,
    processStatusExpired: statusDisplay.isExpired,
    isListingExpired: Boolean(item.isExpired),
    harvestedAt: item.harvestedAt ?? null,
    preSaleDays: item.preSaleDays ?? null,
    sellerBadges: item.sellerBadges ?? [],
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

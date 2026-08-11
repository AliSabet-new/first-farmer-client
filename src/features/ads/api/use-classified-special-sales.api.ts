"use client";

import { useQuery } from "@tanstack/react-query";

import { API_URL } from "@/constants";
import { apiRequest } from "@/lib/api-request";
import { formatCurrency } from "@/lib/format-currency";

import { resolveAdCoverUrl } from "@/features/ads/api/listing-media.utils";
import type { ClassifiedFeedApiItem } from "@/features/ads/api/classified-feed.types";

export type ClassifiedSpecialSaleItem = {
  id: number;
  title: string;
  coverImageUrl: string;
  cityName: string | null;
  priceLabel: string | null;
  discountedPriceLabel: string | null;
  discountPercent: number | null;
  href: string;
  promotionUntil: string | null;
  promotionStyleBadge: string | null;
  promotionIsQuickSale: boolean;
  listingType: string | null;
  categoryName: string | null;
};

type SpecialSalesApiResponse = {
  status: string;
  message: string;
  data: {
    items: ClassifiedFeedApiItem[];
  };
};

const normalizeItem = (item: ClassifiedFeedApiItem): ClassifiedSpecialSaleItem => {
  const coverImageUrl = resolveAdCoverUrl(item.coverImage);
  const price = item.price != null ? Number(item.price) : 0;
  const hasPrice = !item.isNegotiable && Number.isFinite(price) && price > 0;
  const discountPercent =
    item.promotionDiscountPercent != null && item.promotionDiscountPercent > 0
      ? item.promotionDiscountPercent
      : item.discount != null && Number(item.discount) > 0
        ? Number(item.discount)
        : null;
  const discountedPrice =
    hasPrice && discountPercent != null ? Math.round(price * (1 - discountPercent / 100)) : null;

  return {
    id: item.id,
    title: item.title?.trim() || "پیشنهاد ویژه",
    coverImageUrl,
    cityName: item.cityName,
    priceLabel: hasPrice ? formatCurrency(price) : null,
    discountedPriceLabel: discountedPrice != null ? formatCurrency(discountedPrice) : null,
    discountPercent,
    href: `/ads/${item.id}`,
    promotionUntil: item.promotionUntil ?? null,
    promotionStyleBadge: item.promotionStyleBadge ?? null,
    promotionIsQuickSale: item.promotionIsQuickSale ?? item.promotionTier === 3,
    listingType: item.listingType ?? null,
    categoryName: item.categoryName ?? null,
  };
};

export const useClassifiedSpecialSales = (limit = 6) => {
  return useQuery({
    queryKey: ["classified-special-sales", limit],
    queryFn: async () => {
      if (!API_URL) return [] as ClassifiedSpecialSaleItem[];

      const response = await apiRequest<undefined, SpecialSalesApiResponse>(
        `${API_URL}/classified-listings/special-sales?limit=${limit}`,
        "GET",
      );

      return (response.data?.items ?? []).map(normalizeItem);
    },
    staleTime: 60_000,
  });
};

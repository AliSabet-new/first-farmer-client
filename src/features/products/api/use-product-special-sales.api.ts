"use client";

import { useQuery } from "@tanstack/react-query";

import { API_URL } from "@/constants";
import { apiRequest } from "@/lib/api-request";
import { formatCurrency } from "@/lib/format-currency";

import { resolveListingMediaUrl } from "@/features/ads/api/listing-media.utils";
import type { ProductFeedApiItem } from "@/features/products/api/product-feed.types";

export type ProductSpecialSaleItem = {
  id: number;
  title: string;
  coverImageUrl: string;
  cityName: string | null;
  priceLabel: string | null;
  discountedPriceLabel: string | null;
  discountPercent: number | null;
  href: string;
};

type SpecialSalesApiResponse = {
  status: string;
  message: string;
  data: {
    items: ProductFeedApiItem[];
  };
};

const normalizeItem = (item: ProductFeedApiItem): ProductSpecialSaleItem | null => {
  const coverImageUrl = resolveListingMediaUrl(item.coverImage);
  if (!coverImageUrl) return null;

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
    href: `/products/${item.id}`,
  };
};

export const useProductSpecialSales = (limit = 6) => {
  return useQuery({
    queryKey: ["product-special-sales", limit],
    queryFn: async () => {
      if (!API_URL) return [] as ProductSpecialSaleItem[];

      const response = await apiRequest<undefined, SpecialSalesApiResponse>(
        `${API_URL}/owner-products/special-sales?limit=${limit}`,
        "GET",
      );

      return (response.data?.items ?? [])
        .map(normalizeItem)
        .filter((item): item is ProductSpecialSaleItem => item != null);
    },
    staleTime: 60_000,
  });
};

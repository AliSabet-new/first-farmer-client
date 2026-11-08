"use client";

import { useQuery } from "@tanstack/react-query";

import { API_URL } from "@/constants";
import { apiRequest } from "@/lib/api-request";
import { formatCurrency } from "@/lib/format-currency";

import { resolveProductCoverUrl } from "@/features/ads/api/listing-media.utils";
import type { ProductFeedApiItem } from "@/features/products/api/product-feed.types";
import { formatProductWeight } from "@/features/products/api/product-feed.utils";
import { productListingDates } from "@/features/products/utils/product-listing-expiry";
import {
  getProductProcessStatusLabel,
  productProcessStatusToneClass,
} from "@/features/products/utils/product-process-status-display";

export type ProductSpecialSaleItem = {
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
  weightLabel: string | null;
  processStatus: string | null;
  processStatusLabel: string | null;
  processStatusLabelClass: string | null;
};

type SpecialSalesApiResponse = {
  status: string;
  message: string;
  data: {
    items: ProductFeedApiItem[];
  };
};

const normalizeItem = (item: ProductFeedApiItem): ProductSpecialSaleItem => {
  const coverImageUrl = resolveProductCoverUrl(item.coverImage);
  const price = item.price != null ? Number(item.price) : 0;
  const hasPrice = !item.isNegotiable && Number.isFinite(price) && price > 0;
  const discountPercent =
    item.promotionDiscountPercent != null && item.promotionDiscountPercent > 0
      ? item.promotionDiscountPercent
      : null;
  const discountedPrice =
    hasPrice && discountPercent != null
      ? Math.round(price * (1 - discountPercent / 100))
      : null;

  const formattedWeight = formatProductWeight(
    item.weight != null ? String(item.weight) : null,
    item.weightUnit,
  );

  return {
    id: item.id,
    title: item.title?.trim() || "پیشنهاد ویژه",
    coverImageUrl,
    cityName: item.cityName,
    priceLabel: hasPrice ? formatCurrency(price) : null,
    discountedPriceLabel:
      discountedPrice != null ? formatCurrency(discountedPrice) : null,
    discountPercent,
    href: `/products/${item.id}`,
    promotionUntil: item.promotionUntil ?? null,
    promotionStyleBadge: item.promotionStyleBadge ?? null,
    weightLabel:
      formattedWeight.label && formattedWeight.unit
        ? `${formattedWeight.label} ${formattedWeight.unit}`
        : formattedWeight.label,
    processStatus: item.processStatus ?? null,
    processStatusLabel: getProductProcessStatusLabel(productListingDates(item)),
    processStatusLabelClass: productProcessStatusToneClass(productListingDates(item)),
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

      return (response.data?.items ?? []).map(normalizeItem);
    },
    staleTime: 60_000,
  });
};

import { useQuery } from "@tanstack/react-query";

import { API_URL } from "@/constants";
import { apiRequest } from "@/lib/api-request";
import { formatCurrency } from "@/lib/format-currency";
import { resolveProductCoverUrl } from "@/features/ads/api/listing-media.utils";
import { formatProductWeight } from "@/features/products/api/product-feed.utils";
import { getProductProcessStatusLabel } from "@/features/products/utils/product-process-status-display";

import type {
  LandingOwnerProductApiItem,
  LandingOwnerProductItem,
  LandingOwnerProductsApiResponse,
} from "@/features/home/components/landing-owner-products/api/landing-owner-products.types";

const normalizeItem = (item: LandingOwnerProductApiItem): LandingOwnerProductItem => {
  const coverImageUrl = resolveProductCoverUrl(item.coverImage);

  const price = Number(item.price);
  const isNegotiable = Boolean(item.isNegotiable);
  const hasPrice = !isNegotiable && Number.isFinite(price) && price > 0;
  const discountPercent =
    item.discount != null && Number(item.discount) > 0 ? Number(item.discount) : null;
  const discountedPrice =
    hasPrice && discountPercent != null ? Math.round(price * (1 - discountPercent / 100)) : null;
  const { label: weightLabel, unit: weightUnit } = formatProductWeight(
    item.weight,
    item.weightUnit,
  );

  return {
    id: item.id,
    title: item.title?.trim() || "محصول",
    priceLabel: hasPrice ? formatCurrency(price) : "توافقی",
    discountedPriceLabel: discountedPrice != null ? formatCurrency(discountedPrice) : null,
    isNegotiable,
    coverImageUrl,
    hasVideo: item.hasVideo ?? false,
    cityName: item.cityName ?? item.locationLabel,
    weightLabel,
    weightUnit,
    discountPercent,
    publishedAt: item.publishedAt ?? item.createdAt ?? null,
    processStatus: item.processStatus ?? null,
    processStatusLabel: getProductProcessStatusLabel({
      processStatus: item.processStatus,
      harvestedAt: item.harvestedAt,
      publishedAt: item.publishedAt,
      createdAt: item.createdAt,
      preSaleDays: item.preSaleDays,
    }),
  };
};

export const useLandingOwnerProducts = () => {
  return useQuery({
    queryKey: ["landing", "owner-products"],
    queryFn: async () => {
      if (!API_URL) return [] as LandingOwnerProductItem[];

      const response = await apiRequest<undefined, LandingOwnerProductsApiResponse>(
        `${API_URL}/landing/owner-products`,
        "GET",
      );

      return (response.data?.items ?? []).map(normalizeItem).slice(0, 8);
    },
  });
};

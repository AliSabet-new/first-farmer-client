import { useQuery } from "@tanstack/react-query";

import { landingGet, withLandingCache } from "@/features/home/landing-query";
import { formatCurrency } from "@/lib/format-currency";
import { resolveProductCoverUrl } from "@/features/ads/api/listing-media.utils";
import { formatProductWeight } from "@/features/products/api/product-feed.utils";
import { productListingDates } from "@/features/products/utils/product-listing-expiry";
import { getProductProcessStatusLabel } from "@/features/products/utils/product-process-status-display";

import type {
  LandingOwnerProductApiItem,
  LandingOwnerProductItem,
  LandingOwnerProductsApiResponse,
} from "@/features/home/components/landing-owner-products/api/landing-owner-products.types";

export const normalizeLandingOwnerProductItem = (
  item: LandingOwnerProductApiItem,
): LandingOwnerProductItem => {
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
    createdAt: item.createdAt ?? null,
    harvestedAt: item.harvestedAt ?? null,
    preSaleDays: item.preSaleDays ?? null,
    harvestWindowDays: item.harvestWindowDays ?? null,
    processStatus: item.processStatus ?? null,
    processStatusLabel: getProductProcessStatusLabel(productListingDates(item)),
  };
};

export const normalizeLandingOwnerProducts = (
  items: LandingOwnerProductApiItem[] | undefined,
) => (items ?? []).map(normalizeLandingOwnerProductItem).slice(0, 8);

export const fetchLandingOwnerProducts = async () => {
  const response = await landingGet<LandingOwnerProductsApiResponse>(
    "/landing/owner-products",
  );
  return normalizeLandingOwnerProducts(response?.data?.items);
};

export const useLandingOwnerProducts = (
  initialData?: LandingOwnerProductItem[],
) => {
  return useQuery({
    queryKey: ["landing", "owner-products"],
    queryFn: fetchLandingOwnerProducts,
    ...withLandingCache(initialData),
  });
};

import { useQuery } from "@tanstack/react-query";

import { API_URL, STORAGE_URL } from "@/constants";
import { apiRequest } from "@/lib/api-request";
import { formatCurrency } from "@/lib/format-currency";
import { getProcessStatusDisplayLabel } from "@/features/products/utils/process-status";

import type {
  LandingOwnerProductApiItem,
  LandingOwnerProductItem,
  LandingOwnerProductsApiResponse,
} from "@/features/home/components/landing-owner-products/api/landing-owner-products.types";

const resolveMediaUrl = (value?: string | null): string | null => {
  if (!value?.trim()) return null;

  if (value.startsWith("http://") || value.startsWith("https://")) {
    return value;
  }

  if (!STORAGE_URL) return value;

  return `${STORAGE_URL}${value.startsWith("/") ? value : `/${value}`}`;
};

const formatWeight = (weight: string | null | undefined) => {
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

const normalizeItem = (item: LandingOwnerProductApiItem): LandingOwnerProductItem | null => {
  const coverImageUrl = resolveMediaUrl(item.coverImage);
  if (!coverImageUrl) return null;

  const price = Number(item.price);
  const isNegotiable = Boolean(item.isNegotiable);
  const hasPrice = !isNegotiable && Number.isFinite(price) && price > 0;
  const discountPercent =
    item.discount != null && Number(item.discount) > 0 ? Number(item.discount) : null;
  const discountedPrice =
    hasPrice && discountPercent != null ? Math.round(price * (1 - discountPercent / 100)) : null;
  const { label: weightLabel, unit: weightUnit } = formatWeight(item.weight);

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
    promotionTier: item.promotionTier ?? null,
    promotionBadgeLabel: item.promotionBadgeLabel ?? null,
    promotionUntil: item.promotionUntil ?? null,
    promotionIsQuickSale: item.promotionIsQuickSale ?? item.promotionTier === 3,
    processStatus: item.processStatus ?? null,
    processStatusLabel: getProcessStatusDisplayLabel(item.processStatus),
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

      return (response.data?.items ?? [])
        .map(normalizeItem)
        .filter((item): item is LandingOwnerProductItem => item != null)
        .slice(0, 8);
    },
  });
};

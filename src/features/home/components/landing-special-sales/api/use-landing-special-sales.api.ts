import { useQuery } from "@tanstack/react-query";

import { API_URL, STORAGE_URL } from "@/constants";
import { apiRequest } from "@/lib/api-request";
import { formatCurrency } from "@/lib/format-currency";

import type {
  LandingSpecialSaleApiItem,
  LandingSpecialSaleItem,
  LandingSpecialSalesApiResponse,
} from "@/features/home/components/landing-special-sales/api/landing-special-sales.types";

const resolveMediaUrl = (value?: string | null): string | null => {
  if (!value?.trim()) return null;
  if (value.startsWith("http://") || value.startsWith("https://")) return value;
  if (!STORAGE_URL) return value;
  return `${STORAGE_URL}${value.startsWith("/") ? value : `/${value}`}`;
};

const normalizeItem = (item: LandingSpecialSaleApiItem): LandingSpecialSaleItem | null => {
  const coverImageUrl = resolveMediaUrl(item.coverImage);
  if (!coverImageUrl) return null;

  const price = item.price != null ? Number(item.price) : 0;
  const hasPrice = !item.isNegotiable && Number.isFinite(price) && price > 0;
  const discountPercent =
    item.promotionDiscountPercent != null && Number(item.promotionDiscountPercent) > 0
      ? Number(item.promotionDiscountPercent)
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
    promotionUntil: item.promotionUntil ?? null,
    href: item.entityType === "OWNER_PRODUCT" ? `/products/${item.id}` : `/ads/${item.id}`,
  };
};

export const useLandingSpecialSales = () => {
  return useQuery({
    queryKey: ["landing", "special-sales"],
    queryFn: async () => {
      if (!API_URL) return [] as LandingSpecialSaleItem[];

      const response = await apiRequest<undefined, LandingSpecialSalesApiResponse>(
        `${API_URL}/landing/special-sales`,
        "GET",
      );

      return (response.data?.items ?? [])
        .map(normalizeItem)
        .filter((item): item is LandingSpecialSaleItem => item != null);
    },
  });
};

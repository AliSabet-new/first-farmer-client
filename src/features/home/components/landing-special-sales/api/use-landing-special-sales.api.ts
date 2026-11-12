import { useQuery } from "@tanstack/react-query";

import { formatCurrency } from "@/lib/format-currency";
import { resolveAdCoverUrl, resolveProductCoverUrl } from "@/features/ads/api/listing-media.utils";
import { landingGet, withLandingCache } from "@/features/home/landing-query";

import type {
  LandingSpecialSaleApiItem,
  LandingSpecialSaleItem,
  LandingSpecialSalesApiResponse,
} from "@/features/home/components/landing-special-sales/api/landing-special-sales.types";

const normalizeItem = (item: LandingSpecialSaleApiItem): LandingSpecialSaleItem => {
  const coverImageUrl =
    item.entityType === "OWNER_PRODUCT"
      ? resolveProductCoverUrl(item.coverImage)
      : resolveAdCoverUrl(item.coverImage);

  const price = item.price != null ? Number(item.price) : 0;
  const hasPrice = !item.isNegotiable && Number.isFinite(price) && price > 0;
  const discountPercent =
    item.promotionDiscountPercent != null && Number(item.promotionDiscountPercent) > 0
      ? Number(item.promotionDiscountPercent)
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

export const fetchLandingSpecialSales = async () => {
  const response = await landingGet<LandingSpecialSalesApiResponse>(
    "/landing/special-sales",
  );
  return (response?.data?.items ?? []).map(normalizeItem);
};

export const useLandingSpecialSales = () => {
  return useQuery({
    queryKey: ["landing", "special-sales"],
    queryFn: fetchLandingSpecialSales,
    ...withLandingCache(),
  });
};

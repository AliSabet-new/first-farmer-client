import { useQuery } from "@tanstack/react-query";

import { API_URL, STORAGE_URL } from "@/constants";
import { apiRequest } from "@/lib/api-request";

import type {
  LandingMarketPriceApiItem,
  LandingMarketPriceItem,
  LandingMarketPricesApiResponse,
} from "@/features/home/components/landing-market-prices/api/landing-market-prices.types";

const resolveMediaUrl = (value?: string | null): string | null => {
  if (!value?.trim()) return null;

  if (value.startsWith("http://") || value.startsWith("https://")) {
    return value;
  }

  if (!STORAGE_URL) return value;

  return `${STORAGE_URL}${value.startsWith("/") ? value : `/${value}`}`;
};

const normalizeItem = (item: LandingMarketPriceApiItem): LandingMarketPriceItem | null => {
  const minPrice = Number(item.minPrice);
  const maxPrice = Number(item.maxPrice);
  const referencePrice = Number(item.referencePrice);

  if (!Number.isFinite(minPrice) || !Number.isFinite(maxPrice)) {
    return null;
  }

  return {
    id: item.id,
    name: item.commodityName,
    hubName: item.hubName,
    iconUrl: resolveMediaUrl(item.commodityIcon),
    minPrice,
    maxPrice,
    referencePrice: Number.isFinite(referencePrice) ? referencePrice : 0,
    priceHistory: item.priceHistory.map((entry) => ({
      minPrice: Number(entry.minPrice),
      maxPrice: Number(entry.maxPrice),
      referencePrice: entry.referencePrice != null ? Number(entry.referencePrice) : null,
    })),
  };
};

export const useLandingMarketPrices = () => {
  return useQuery({
    queryKey: ["landing", "market-prices"],
    queryFn: async () => {
      if (!API_URL) return [] as LandingMarketPriceItem[];

      const response = await apiRequest<undefined, LandingMarketPricesApiResponse>(
        `${API_URL}/landing/market-prices`,
        "GET",
      );

      return (response.data?.items ?? [])
        .map(normalizeItem)
        .filter((item): item is LandingMarketPriceItem => item != null);
    },
  });
};

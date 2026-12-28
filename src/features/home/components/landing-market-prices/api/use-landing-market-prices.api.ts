import { useQuery } from "@tanstack/react-query";

import { STORAGE_URL } from "@/constants";
import { landingGet, withLandingCache } from "@/features/home/landing-query";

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

export const normalizeLandingMarketPriceItem = (
  item: LandingMarketPriceApiItem,
): LandingMarketPriceItem | null => {
  const supplyFlag = item.isSupplyDemand;
  const isSupplyDemand =
    supplyFlag === true || supplyFlag === 1 || supplyFlag === "1";
  const minPrice = Number(item.minPrice);
  const maxPrice = Number(item.maxPrice);
  const referencePrice = Number(item.referencePrice);

  if (!isSupplyDemand && (!Number.isFinite(minPrice) || !Number.isFinite(maxPrice))) {
    return null;
  }

  const changePercent =
    !isSupplyDemand && item.changePercent != null && Number.isFinite(Number(item.changePercent))
      ? Number(item.changePercent)
      : null;

  return {
    id: item.id,
    name: item.commodityName,
    hubName: item.hubName,
    iconUrl: resolveMediaUrl(item.commodityIcon),
    minPrice: Number.isFinite(minPrice) ? minPrice : 0,
    maxPrice: Number.isFinite(maxPrice) ? maxPrice : 0,
    referencePrice: Number.isFinite(referencePrice) ? referencePrice : 0,
    changePercent,
    minChangePercent: item.minChangePercent ?? null,
    maxChangePercent: item.maxChangePercent ?? null,
    changeType: item.changeType ?? null,
    basisStatus: item.basisStatus ?? "missing-baseline",
    basisDate: item.basisDate ?? null,
    weeksDistance: item.weeksDistance ?? null,
    isSupplyDemand,
  };
};

export const normalizeLandingMarketPrices = (
  items: LandingMarketPriceApiItem[] | undefined,
) =>
  (items ?? [])
    .map(normalizeLandingMarketPriceItem)
    .filter((item): item is LandingMarketPriceItem => item != null);

export const fetchLandingMarketPrices = async () => {
  const response = await landingGet<LandingMarketPricesApiResponse>(
    "/landing/market-prices",
  );
  return normalizeLandingMarketPrices(response?.data?.items);
};

export const useLandingMarketPrices = (
  initialData?: LandingMarketPriceItem[],
) => {
  return useQuery({
    queryKey: ["landing", "market-prices"],
    queryFn: fetchLandingMarketPrices,
    ...withLandingCache(initialData),
  });
};

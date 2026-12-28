import { STORAGE_URL } from "@/constants";
import { formatCurrency } from "@/lib/format-currency";

import type {
  MarketPriceHubApiItem,
  MarketPriceHubFeed,
  MarketPriceHubItemsApiResponse,
  MarketPriceItem,
} from "@/features/prices/api/market-price.types";

export const resolvePriceIconUrl = (value?: string | null): string | null => {
  if (!value?.trim()) return null;

  if (value.startsWith("http://") || value.startsWith("https://")) {
    return value;
  }

  if (!STORAGE_URL) return value;

  return `${STORAGE_URL}${value.startsWith("/") ? value : `/${value}`}`;
};

/** Prefer API `changePercent`; empty/null means no badge (no local calc). */
const resolveChangePercent = (value: number | string | null | undefined): number | null => {
  if (value == null || value === "") return null;
  const numeric = Number(value);
  return Number.isFinite(numeric) ? numeric : null;
};

const asSupplyDemand = (value: boolean | number | string | null | undefined) =>
  value === true || value === 1 || value === "1";

const normalizeItem = (item: MarketPriceHubApiItem): MarketPriceItem | null => {
  const isSupplyDemand = asSupplyDemand(item.isSupplyDemand);
  const minPrice = Number(item.minPrice);
  const maxPrice = Number(item.maxPrice);
  const referencePrice = Number(item.referencePrice);

  if (!isSupplyDemand && (!Number.isFinite(minPrice) || !Number.isFinite(maxPrice))) {
    return null;
  }

  const priceHistory = item.priceHistory.map((entry) => ({
    minPrice: Number(entry.minPrice),
    maxPrice: Number(entry.maxPrice),
    referencePrice: entry.referencePrice != null ? Number(entry.referencePrice) : null,
  }));

  const title = item.variantName
    ? `${item.commodityName} (${item.variantName})`
    : item.commodityName;

  return {
    id: item.id,
    title,
    iconUrl: resolvePriceIconUrl(item.commodityIcon),
    parentCommodityId: item.parentCommodityId,
    minPrice: Number.isFinite(minPrice) ? minPrice : 0,
    maxPrice: Number.isFinite(maxPrice) ? maxPrice : 0,
    referencePrice: Number.isFinite(referencePrice) ? referencePrice : 0,
    effectiveDate: item.effectiveDate,
    changePercent: isSupplyDemand ? null : resolveChangePercent(item.changePercent),
    minChangePercent: item.minChangePercent ?? null,
    maxChangePercent: item.maxChangePercent ?? null,
    changeType: item.changeType ?? null,
    basisStatus: item.basisStatus ?? "missing-baseline",
    basisDate: item.basisDate ?? null,
    weeksDistance: item.weeksDistance ?? null,
    isSupplyDemand,
    priceHistory,
  };
};

export const normalizeHubFeed = (
  response: MarketPriceHubItemsApiResponse["data"],
): MarketPriceHubFeed => ({
  hub: {
    id: response.hub.id,
    name: response.hub.name,
    slug: response.hub.slug,
    publishDeadline: response.hub.publishDeadline,
  },
  categories: response.categories,
  items: response.items
    .map(normalizeItem)
    .filter((item): item is MarketPriceItem => item != null),
});

export const formatPriceDate = (value: string | null | undefined) => {
  if (!value) return null;

  const date = new Date(value.includes("T") ? value : `${value}T00:00:00`);
  if (Number.isNaN(date.getTime())) return null;

  return new Intl.DateTimeFormat("fa-IR", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    timeZone: "Asia/Tehran",
  }).format(date);
};

export const getPriceValidityLabel = (publishDeadline: string | null) => {
  if (!publishDeadline) return "نامحدود";
  return formatPriceDate(publishDeadline) ?? "نامحدود";
};

export const isPriceListExpired = (publishDeadline: string | null) => {
  if (!publishDeadline) return false;

  const deadline = new Date(publishDeadline.replace(" ", "T")).getTime();
  return !Number.isNaN(deadline) && deadline < Date.now();
};

export const isPriceListExpiringSoon = (
  publishDeadline: string | null,
  withinHours = 24,
) => {
  if (!publishDeadline || isPriceListExpired(publishDeadline)) return false;

  const deadline = new Date(publishDeadline.replace(" ", "T")).getTime();
  if (Number.isNaN(deadline)) return false;

  const diff = deadline - Date.now();
  return diff > 0 && diff <= withinHours * 60 * 60 * 1000;
};

export const formatPriceAmount = (value: number) => `${formatCurrency(value)} ت`;

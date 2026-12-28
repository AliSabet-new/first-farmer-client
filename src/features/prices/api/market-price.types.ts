export type MarketPriceHistoryEntry = {
  minPrice: string;
  maxPrice: string;
  referencePrice: string | null;
  effectiveDate: string;
};

export type MarketPriceHubApiItem = {
  id: string;
  trackedItemId: number;
  hubId: number;
  commodityId: number;
  commodityName: string;
  commodityIcon: string | null;
  parentCommodityId: number | null;
  unit: string;
  variantId: number | null;
  variantName: string | null;
  minPrice: string;
  maxPrice: string;
  referencePrice: string | null;
  effectiveDate: string;
  changePercent?: number | null;
  minChangePercent?: number | null;
  maxChangePercent?: number | null;
  changeType?: "weekly" | "latest-official" | "missing-baseline" | null;
  basisStatus?: "valid" | "missing-baseline";
  basisDate?: string | null;
  weeksDistance?: number | null;
  isSupplyDemand?: boolean | number | null;
  priceHistory: MarketPriceHistoryEntry[];
};

export type MarketPriceCategoryApiItem = {
  id: number;
  name: string;
};

export type MarketPriceHubApi = {
  id: number;
  name: string;
  slug: string;
  provinceId: number | null;
  cityId: number | null;
  sortOrder: number;
  publishDeadline: string | null;
};

export type MarketPriceHubItemsApiResponse = {
  status: string;
  message: string;
  data: {
    hub: MarketPriceHubApi;
    categories: MarketPriceCategoryApiItem[];
    items: MarketPriceHubApiItem[];
  };
};

export type MarketPriceHubsApiResponse = {
  status: string;
  message: string;
  data: MarketPriceHubApi[];
};

export type MarketPriceHub = {
  id: number;
  name: string;
  slug: string;
  publishDeadline: string | null;
};

export type MarketPriceCategory = {
  id: number;
  name: string;
};

export type MarketPriceItem = {
  id: string;
  title: string;
  iconUrl: string | null;
  parentCommodityId: number | null;
  minPrice: number;
  maxPrice: number;
  referencePrice: number;
  effectiveDate: string;
  changePercent: number | null;
  minChangePercent: number | null;
  maxChangePercent: number | null;
  changeType: "weekly" | "latest-official" | "missing-baseline" | null;
  basisStatus: "valid" | "missing-baseline";
  basisDate: string | null;
  weeksDistance: number | null;
  isSupplyDemand: boolean;
  priceHistory: Array<{
    minPrice: number;
    maxPrice: number;
    referencePrice: number | null;
  }>;
};

export type MarketPriceHubFeed = {
  hub: MarketPriceHub;
  categories: MarketPriceCategory[];
  items: MarketPriceItem[];
};

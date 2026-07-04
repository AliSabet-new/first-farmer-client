export type LandingMarketPriceHistoryEntry = {
  minPrice: string;
  maxPrice: string;
  referencePrice: string | null;
  effectiveDate: string;
};

export type LandingMarketPriceApiItem = {
  id: string;
  trackedItemId: number;
  hubId: number;
  hubName: string;
  commodityId: number;
  commodityName: string;
  commodityIcon: string | null;
  unit: string;
  variantId: number | null;
  variantName: string | null;
  minPrice: string | null;
  maxPrice: string | null;
  referencePrice: string | null;
  effectiveDate: string | null;
  priceHistory: LandingMarketPriceHistoryEntry[];
};

export type LandingMarketPricesApiResponse = {
  status: string;
  message: string;
  data: {
    items: LandingMarketPriceApiItem[];
  };
};

export type LandingMarketPriceItem = {
  id: string;
  name: string;
  hubName: string;
  iconUrl: string | null;
  minPrice: number;
  maxPrice: number;
  referencePrice: number;
  priceHistory: Array<{
    minPrice: number;
    maxPrice: number;
    referencePrice: number | null;
  }>;
};

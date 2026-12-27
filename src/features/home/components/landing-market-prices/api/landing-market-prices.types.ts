export type LandingMarketPriceApiItem = {
  id: string;
  hubName: string;
  commodityName: string;
  commodityIcon: string | null;
  minPrice: string | null;
  maxPrice: string | null;
  referencePrice: string | null;
  changePercent?: number | null;
  isSupplyDemand?: boolean | number | string | null;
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
  changePercent: number | null;
  isSupplyDemand: boolean;
};

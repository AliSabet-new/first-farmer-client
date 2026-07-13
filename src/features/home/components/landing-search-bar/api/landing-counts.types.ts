export type LandingCountsApiData = {
  classifiedListings: number;
  ownerProducts: number;
  activeUsers: number;
  advertisements?: number;
  properties?: number;
};

export type LandingCountsApiResponse = {
  status: string;
  message: string;
  data: LandingCountsApiData;
};

export type LandingCounts = {
  classifiedListings: number;
  ownerProducts: number;
  activeUsers: number;
};

export type LandingCountTickerItem = {
  id: string;
  countLabel: string;
  suffix: string;
};

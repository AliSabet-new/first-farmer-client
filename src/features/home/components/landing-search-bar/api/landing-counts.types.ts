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
  /** Main line (emoji + copy), shown on the right in RTL */
  primary?: string;
  /** Optional icon shown before the primary text */
  iconSrc?: string | null;
  /** Optional parts when embedding the brand logo in the line */
  prefix?: string;
  suffix?: string;
  showLogo?: boolean;
  /** Optional chip on the left of the main line */
  badge?: string | null;
};

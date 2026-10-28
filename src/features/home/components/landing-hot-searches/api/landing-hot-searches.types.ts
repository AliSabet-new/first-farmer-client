export type LandingHotSearchApiItem = {
  id: number;
  title: string;
  coverImage: string | null;
  cityName: string | null;
  locationLabel: string | null;
  entityType: "CLASSIFIED" | "OWNER_PRODUCT";
  searchTerm: string;
};

export type LandingHotSearchesApiResponse = {
  data?: {
    items?: LandingHotSearchApiItem[];
  };
};

export type LandingHotSearchItem = {
  id: number;
  title: string;
  coverImageUrl: string;
  cityName: string | null;
  href: string;
  entityType: "CLASSIFIED" | "OWNER_PRODUCT";
  /** Raw keyword for search / market-pulse compare. */
  searchTerm: string;
};

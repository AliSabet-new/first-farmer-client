export type LandingOwnerProductApiItem = {
  id: number;
  title: string | null;
  price: string;
  weight: string | null;
  weightUnit?: string | null;
  isNegotiable?: boolean;
  discount?: string | null;
  coverImage: string | null;
  hasVideo?: boolean;
  cityName: string | null;
  locationLabel: string | null;
  publishedAt: string | null;
  createdAt?: string | null;
  harvestedAt?: string | null;
  preSaleDays?: number | null;
  harvestWindowDays?: number | null;
  processStatus?: string | null;
};

export type LandingOwnerProductsApiResponse = {
  status: string;
  message: string;
  data: {
    items: LandingOwnerProductApiItem[];
  };
};

export type LandingOwnerProductItem = {
  id: number;
  title: string;
  priceLabel: string;
  discountedPriceLabel: string | null;
  isNegotiable: boolean;
  coverImageUrl: string;
  hasVideo: boolean;
  cityName: string | null;
  weightLabel: string | null;
  weightUnit: string | null;
  discountPercent: number | null;
  publishedAt: string | null;
  createdAt?: string | null;
  harvestedAt?: string | null;
  preSaleDays?: number | null;
  harvestWindowDays?: number | null;
  processStatus?: string | null;
  processStatusLabel?: string | null;
};

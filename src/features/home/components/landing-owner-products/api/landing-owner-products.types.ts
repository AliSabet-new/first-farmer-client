export type LandingOwnerProductApiItem = {
  id: number;
  title: string | null;
  price: string;
  weight: string | null;
  isNegotiable?: boolean;
  discount?: string | null;
  coverImage: string | null;
  hasVideo?: boolean;
  cityName: string | null;
  locationLabel: string | null;
  publishedAt: string | null;
  createdAt?: string | null;
  promotionTier?: number | null;
  promotionBadgeLabel?: string | null;
  promotionUntil?: string | null;
  promotionIsQuickSale?: boolean;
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
  promotionTier?: number | null;
  promotionBadgeLabel?: string | null;
  promotionUntil?: string | null;
  promotionIsQuickSale?: boolean;
  processStatus?: string | null;
  processStatusLabel?: string | null;
};

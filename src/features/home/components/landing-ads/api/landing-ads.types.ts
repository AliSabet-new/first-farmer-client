export type LandingAdApiItem = {
  id: number;
  title: string;
  price: string | null;
  isFixedPrice: boolean;
  isNegotiable?: boolean;
  discount: string | null;
  listingType: string;
  coverImage: string | null;
  hasVideo?: boolean;
  cityName: string | null;
  provinceName: string | null;
  locationLabel: string | null;
  categoryName: string | null;
  publishedAt: string | null;
  createdAt: string;
  updatedAt?: string;
  promotionTier?: number | null;
  promotionBadgeLabel?: string | null;
  promotionUntil?: string | null;
  promotionIsQuickSale?: boolean;
};

export type LandingAdsApiResponse = {
  status: string;
  message: string;
  data: {
    items: LandingAdApiItem[];
  };
};

export type LandingAdItem = {
  id: number;
  title: string;
  coverImageUrl: string;
  hasVideo: boolean;
  cityName: string | null;
  priceLabel: string | null;
  discountedPriceLabel: string | null;
  isNegotiable: boolean;
  isShopInquiry: boolean;
  discountPercent: number | null;
  categoryName: string | null;
  publishedAt: string | null;
  promotionTier?: number | null;
  promotionBadgeLabel?: string | null;
  promotionUntil?: string | null;
  promotionIsQuickSale?: boolean;
};

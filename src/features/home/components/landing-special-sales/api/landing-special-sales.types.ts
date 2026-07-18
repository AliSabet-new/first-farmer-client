export type LandingSpecialSaleApiItem = {
  id: number;
  title: string;
  price: string | null;
  isFixedPrice: boolean;
  isNegotiable?: boolean;
  discount: string | null;
  coverImage: string | null;
  cityName: string | null;
  promotionUntil: string | null;
  promotionDiscountPercent?: number | null;
  promotionTier?: number | null;
  entityType: "CLASSIFIED" | "OWNER_PRODUCT";
};

export type LandingSpecialSalesApiResponse = {
  data?: {
    items?: LandingSpecialSaleApiItem[];
  };
};

export type LandingSpecialSaleItem = {
  id: number;
  title: string;
  coverImageUrl: string;
  cityName: string | null;
  priceLabel: string | null;
  discountedPriceLabel: string | null;
  discountPercent: number | null;
  promotionUntil: string | null;
  href: string;
};

export type LandingOwnerProductApiItem = {
  id: number;
  title: string | null;
  price: string;
  weight: string | null;
  isFixedPrice: boolean;
  coverImage: string | null;
  hasVideo?: boolean;
  cityName: string | null;
  provinceName: string | null;
  locationLabel: string | null;
  publishedAt: string | null;
  createdAt: string;
  updatedAt?: string;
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
  isNegotiable: boolean;
  coverImageUrl: string;
  hasVideo: boolean;
  cityName: string | null;
  weightLabel: string | null;
  weightUnit: string | null;
};

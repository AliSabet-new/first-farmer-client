import type { SellerBadge } from "@/features/listing-detail/seller-badge.types";

export type ProductFeedApiItem = {
  id: number;
  title: string;
  price: string | null;
  weight: string | null;
  weightUnit?: string | null;
  isFixedPrice: boolean;
  isNegotiable?: boolean;
  isExchangeable?: boolean;
  discount: string | null;
  coverImage: string | null;
  hasVideo?: boolean;
  imageCount?: number;
  cityId: number | null;
  cityName: string | null;
  provinceName: string | null;
  locationLabel: string | null;
  categoryId: number | null;
  categoryName: string | null;
  publishedAt: string | null;
  createdAt: string;
  isExpired?: boolean;
  promotionTier?: number | null;
  promotionBadgeLabel?: string | null;
  promotionUntil?: string | null;
  promotionIsQuickSale?: boolean;
  promotionIsSpecialSale?: boolean;
  promotionDiscountPercent?: number | null;
  promotionStyleBadge?: string | null;
  processStatus?: string | null;
  harvestedAt?: string | null;
  preSaleDays?: number | null;
  harvestWindowDays?: number | null;
  sellerBadges?: SellerBadge[] | null;
};

export type ProductFeedPagination = {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPreviousPage: boolean;
};

export type ProductFeedApiResponse = {
  status: string;
  message: string;
  data: {
    data: ProductFeedApiItem[];
    pagination: ProductFeedPagination;
  };
};

export type ProductFeedItem = {
  id: number;
  title: string;
  coverImageUrl: string;
  hasVideo: boolean;
  imageCount: number;
  cityName: string | null;
  provinceName: string | null;
  weightLabel: string | null;
  weightUnit: string | null;
  priceLabel: string | null;
  discountedPriceLabel: string | null;
  isNegotiable: boolean;
  discountPercent: number | null;
  categoryId: number | null;
  categoryName: string | null;
  publishedAt: string | null;
  promotionTier: number | null;
  promotionBadgeLabel: string | null;
  promotionUntil: string | null;
  promotionIsQuickSale: boolean;
  priceValue: number | null;
  createdAt: string | null;
  processStatus: string | null;
  processStatusLabel: string | null;
  processStatusExpired: boolean;
  isListingExpired: boolean;
  harvestedAt: string | null;
  preSaleDays: number | null;
  harvestWindowDays: number | null;
  sellerBadges: SellerBadge[];
};

export type ProductFeedFilters = {
  search?: string;
  categoryId?: number | null;
  provinceId?: number | null;
  cityId?: number | null;
  publishedWithin?: "today" | "yesterday" | "older" | null;
  promotion?: "quick_sale" | null;
  priceMin?: number | null;
  priceMax?: number | null;
  /** Products that have lat/lng on the map. */
  hasLocation?: boolean;
  /** Public listings owned by this user. */
  userId?: number | null;
};

export type {
  CategoryOption,
  ProvinceOption,
  CityOption,
} from "@/features/ads/api/classified-feed.types";

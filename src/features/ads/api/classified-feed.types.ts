import type { ListingType } from "@/features/ads/api/ad-detail.types";
import type { SellerBadge } from "@/features/listing-detail/seller-badge.types";

export type ClassifiedFeedApiItem = {
  id: number;
  title: string;
  price: string | null;
  isFixedPrice: boolean;
  isNegotiable?: boolean;
  discount: string | null;
  coverImage: string | null;
  hasVideo?: boolean;
  imageCount?: number;
  cityName: string | null;
  provinceName: string | null;
  locationLabel: string | null;
  categoryId: number | null;
  categoryName: string | null;
  listingType?: string | null;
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
  sellerBadges?: SellerBadge[] | null;
};

export type ClassifiedFeedPagination = {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPreviousPage: boolean;
};

export type ClassifiedFeedApiResponse = {
  status: string;
  message: string;
  data: {
    data: ClassifiedFeedApiItem[];
    pagination: ClassifiedFeedPagination;
  };
};

export type ClassifiedFeedItem = {
  id: number;
  title: string;
  coverImageUrl: string;
  hasVideo: boolean;
  imageCount: number;
  cityName: string | null;
  provinceName: string | null;
  priceLabel: string | null;
  discountedPriceLabel: string | null;
  isNegotiable: boolean;
  isShopInquiry: boolean;
  discountPercent: number | null;
  categoryId: number | null;
  categoryName: string | null;
  listingType?: string | null;
  publishedAt: string | null;
  createdAt: string | null;
  isListingExpired: boolean;
  promotionTier: number | null;
  promotionBadgeLabel: string | null;
  promotionUntil: string | null;
  promotionIsQuickSale: boolean;
  priceValue: number | null;
  sellerBadges: SellerBadge[];
};

export type ClassifiedFeedFilters = {
  search?: string;
  categoryId?: number | null;
  listingType?: ListingType | null;
  provinceId?: number | null;
  cityId?: number | null;
  publishedWithin?: "today" | "yesterday" | "older" | null;
  promotion?: "quick_sale" | null;
  priceMin?: number | null;
  priceMax?: number | null;
  /** Public listings owned by this user. */
  userId?: number | null;
};

export type CategoryOption = {
  id: number;
  name: string;
  slug: string;
  icon?: string | null;
  attributeFields?: unknown;
};

export type ProvinceOption = {
  id: number;
  name: string;
  slug: string;
};

export type CityOption = {
  id: number;
  name: string;
  slug: string;
  provinceId: number;
};

import type { ListingVideo } from "@/features/video/api/video.types";
import type { SellerBadge } from "@/features/listing-detail/seller-badge.types";

export type ProductDetailMediaApiItem = {
  id: number;
  filePath: string;
  mediaKind: "IMAGE" | "VIDEO";
  sortOrder: number;
};

export type ProductDetailApiItem = {
  id: number;
  userId: number | null;
  sellerResponseStatus: "AVAILABLE" | "BUSY" | null;
  title: string | null;
  description: string | null;
  phone: string | null;
  price: string;
  weight: string | null;
  weightUnit?: string | null;
  isFixedPrice: boolean;
  isNegotiable?: boolean;
  isExchangeable: boolean;
  discount: string | null;
  categoryId: number | null;
  cityId: number | null;
  publishedAt: string | null;
  plantedAt: string | null;
  harvestedAt: string | null;
  processStatus?: string | null;
  attributes?: Record<string, unknown> | null;
  viewCount: number;
  createdAt: string;
  promotionTier: number;
  promotionUntil: string | null;
  promotionDiscountPercent: string | null;
  latitude: string | null;
  longitude: string | null;
  address: string | null;
  district: string | null;
  cityName: string | null;
  provinceName: string | null;
  locationLabel: string | null;
  media: ProductDetailMediaApiItem[];
  video?: ListingVideo | null;
  owner?: {
    id: number;
    firstName: string | null;
    lastName: string | null;
    avatar: string | null;
    isVerified: boolean;
    responseStatus: "AVAILABLE" | "BUSY" | null;
    sellerBadges?: SellerBadge[] | null;
  } | null;
  sellerBadges?: SellerBadge[] | null;
  sellerBusiness?: {
    id: number;
    slug: string;
    name: string | null;
    kind: string;
    trustLevel: number;
    logoPath: string | null;
    badges: SellerBadge[];
  } | null;
};

export type ProductDetailApiResponse = {
  status: string;
  message: string;
  data: ProductDetailApiItem;
};

export type ProductDetailMedia = {
  id: number;
  url: string;
  mediaKind: "IMAGE" | "VIDEO";
  sortOrder: number;
  publicId?: string;
  status?: ListingVideo["status"];
  thumbnailUrl?: string | null;
  playerUrl?: string | null;
  hlsUrl?: string | null;
  mp4Url?: string | null;
  title?: string | null;
};

export type ProductDetail = {
  id: number;
  sellerUserId: number | null;
  sellerResponseStatus: "AVAILABLE" | "BUSY";
  title: string;
  description: string | null;
  phone: string | null;
  images: ProductDetailMedia[];
  video: ProductDetailMedia | null;
  locationLabel: string | null;
  provinceName: string | null;
  cityName: string | null;
  address: string | null;
  district: string | null;
  latitude: number | null;
  longitude: number | null;
  weightLabel: string | null;
  weightUnit: string | null;
  priceLabel: string | null;
  discountedPriceLabel: string | null;
  isNegotiable: boolean;
  discountPercent: number | null;
  isExchangeable: boolean;
  categoryId: number | null;
  categoryName: string | null;
  publishedAt: string | null;
  plantedAt: string | null;
  harvestedAt: string | null;
  processStatus?: string | null;
  viewCount: number;
  createdAt: string;
  promotionTier: number;
  promotionBadgeLabel: string | null;
  promotionUntil: string | null;
  promotionIsQuickSale: boolean;
  mapsUrl: string | null;
  owner: {
    id: number;
    firstName: string | null;
    lastName: string | null;
    avatar: string | null;
    isVerified: boolean;
    responseStatus: "AVAILABLE" | "BUSY" | null;
    sellerBadges: SellerBadge[];
  } | null;
  sellerBadges: SellerBadge[];
  sellerBusiness: {
    id: number;
    slug: string;
    name: string | null;
    kind: string;
    trustLevel: number;
    logoPath: string | null;
    badges: SellerBadge[];
  } | null;
  attributeRows: Array<{ key: string; label: string; value: string; unit?: string | null }>;
  attributeGridTitle: string;
};

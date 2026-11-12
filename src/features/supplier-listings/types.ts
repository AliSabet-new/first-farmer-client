import type { BusinessKind, PriceUnit, SupplierCapacityPeriod } from "@/features/businesses/types";
import type { ListingVideo } from "@/features/video/api/video.types";

export type SupplierListingMediaItem = {
  id: number;
  path?: string | null;
  url?: string | null;
  mediaKind: "IMAGE" | "VIDEO" | string;
  sortOrder: number;
};

export type SupplierListingImage = {
  id: number;
  url: string;
  path?: string | null;
};

export type SupplierListingVideo = ListingVideo & {
  url?: string | null;
  path?: string | null;
  mediaKind?: "VIDEO";
};

export type SupplierListingBusiness = {
  id: number;
  slug: string;
  name: string;
  logoUrl?: string | null;
  cityName?: string | null;
  provinceName?: string | null;
  ownerUserId: number;
  /** 1 = base, 2+ = verified supplier */
  trustLevel?: number | null;
  listingMode?: "INQUIRY" | "BUY_LINK" | null;
};

export type SupplierListingDetail = {
  id: number;
  businessId: number;
  title: string;
  description?: string | null;
  unit?: PriceUnit | string | null;
  priceUnit?: PriceUnit | string | null;
  basePrice?: string | number | null;
  discount?: string | number | null;
  minOrderQty?: string | number | null;
  minOrderUnit?: PriceUnit | string | null;
  capacityAmount?: string | number | null;
  capacityUnit?: PriceUnit | string | null;
  capacityPeriod?: SupplierCapacityPeriod | string | null;
  capacityNotes?: string | null;
  seasonalityNotes?: string | null;
  packagingNotes?: string | null;
  variety?: string | null;
  grade?: string | null;
  originRegion?: string | null;
  moistureNotes?: string | null;
  activityCategory?: string | null;
  brand?: string | null;
  originType?: string | null;
  originCountry?: string | null;
  itemCondition?: string | null;
  packSize?: string | null;
  availabilityStatus?: "READY" | "INQUIRY" | "LIMITED" | string | null;
  specs?: Record<string, string> | null;
  coverImage?: string | null;
  averageScore?: number | null;
  priceOnRequest?: boolean;
  hasBuyLink?: boolean;
  kind?: "SUPPLIER_CATALOG";
  media?: SupplierListingMediaItem[];
  images?: SupplierListingImage[];
  video?: SupplierListingVideo | null;
  business: SupplierListingBusiness;
  stackKind: BusinessKind;
};

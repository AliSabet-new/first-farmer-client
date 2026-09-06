import type { ApiResponse, PaginatedPayload } from "@/features/businesses/types";
import type { ServiceCategoryPhase0 } from "@/features/service-providers/service-category.registry";

export type ServiceApplicationKind = "SERVICE";

export type ServiceKindPayload = {
  schemaVersion: 1;
  categories: ServiceCategoryPhase0[];
  coverageProvinceIds: number[];
  coverageNationwide: boolean;
  coverageNotes?: string | null;
  defaultServiceRadiusKm?: number | null;
  presenceSharingEnabled: boolean;
  yearsOfExperience?: number | null;
  interestTags: string[];
  specialtyPayload: Record<string, unknown>;
};

export type ServiceBusinessChildProfile = {
  businessId: number;
  status: "ACTIVE" | "INACTIVE";
  categories: ServiceCategoryPhase0[];
  categoryMeta?: Array<{
    id: string;
    slug: string;
    labelFa: string;
    locationPolicy?: string;
    supportsLivePresence?: boolean;
  }>;
  coverageProvinceIds?: number[];
  coverageNationwide?: boolean;
  coverageNotes?: string | null;
  defaultServiceRadiusKm?: number | null;
  presenceSharingEnabled?: boolean;
  yearsOfExperience?: number | null;
  interestTags?: string[];
  specialtyPayload?: Record<string, unknown>;
  name?: string | null;
  description?: string | null;
  logoPath?: string | null;
  logoUrl?: string | null;
  coverPath?: string | null;
  galleryPaths?: string[];
  videoPublicId?: string | null;
  media?: {
    logoUrl?: string | null;
    coverUrl?: string | null;
    gallery?: Array<{ path: string; url: string }>;
    galleryUrls?: string[];
    videoPublicId?: string | null;
    video?: unknown;
  };
  provinceId?: number | null;
  cityId?: number | null;
  provinceName?: string | null;
  cityName?: string | null;
  locationLabel?: string | null;
  address?: string | null;
  addressLine?: string | null;
  latitude?: number | string | null;
  longitude?: number | string | null;
  createdAt?: string;
  updatedAt?: string;
};

export type ServicePricingBasis =
  | "PER_HECTARE"
  | "PER_HOUR"
  | "PER_DAY"
  | "PER_JOB"
  | "FIXED";

export const SERVICE_PRICING_BASIS_LABELS: Record<ServicePricingBasis, string> =
  {
    PER_HECTARE: "هر هکتار",
    PER_HOUR: "هر ساعت",
    PER_DAY: "هر روز",
    PER_JOB: "هر کار",
    FIXED: "قیمت ثابت",
  };

export type ServiceOfferingStatus = "ACTIVE" | "INACTIVE" | "DRAFT";

export type ServiceOffering = {
  id: number;
  businessId: number;
  category: ServiceCategoryPhase0;
  categoryMeta?: {
    id: string;
    slug: string;
    labelFa: string;
    locationPolicy?: string;
  };
  title: string;
  description?: string | null;
  modes?: string[];
  status: ServiceOfferingStatus | string;
  isAvailable?: boolean;
  pricingBasis?: ServicePricingBasis | string | null;
  priceRate?: string | number | null;
  /** @deprecated prefer priceRate */
  priceAmount?: string | number | null;
  currency?: string | null;
  provinceId?: number | null;
  cityId?: number | null;
  provinceName?: string | null;
  cityName?: string | null;
  latitude?: number | string | null;
  longitude?: number | string | null;
  address?: string | null;
  specialtyJson?: Record<string, unknown> | null;
  coverPath?: string | null;
  coverUrl?: string | null;
  media?: {
    coverUrl?: string | null;
    gallery?: Array<{ path: string; url: string }>;
  };
  business?: {
    id: number;
    name?: string | null;
    slug?: string | null;
    logoUrl?: string | null;
  } | null;
  presence?: {
    status?: string;
    latitude?: number;
    longitude?: number;
    updatedAt?: string;
  } | null;
  createdAt?: string;
  updatedAt?: string;
};

export type ServiceMarker = {
  id: number;
  offeringId?: number | null;
  businessId?: number;
  title: string;
  category: ServiceCategoryPhase0;
  status?: string;
  latitude: number;
  longitude: number;
  priceRate?: string | number | null;
  /** @deprecated prefer priceRate */
  priceAmount?: string | number | null;
  pricingBasis?: string | null;
  distanceKm?: number | null;
  coverUrl?: string | null;
  businessName?: string | null;
  business?: {
    name?: string | null;
    slug?: string | null;
    logoUrl?: string | null;
  } | null;
  cityName?: string | null;
  isLive?: boolean;
  updatedAt?: string | null;
};

export const resolveServicePrice = (item: {
  priceRate?: string | number | null;
  priceAmount?: string | number | null;
}) => item.priceRate ?? item.priceAmount ?? null;

export type ServiceMarkersResponse = {
  category: string;
  ttlSeconds?: number;
  markers: ServiceMarker[];
};

export type ServiceProviderPublic = {
  id: number;
  slug: string;
  name: string;
  displayName?: string | null;
  description?: string | null;
  categories?: ServiceCategoryPhase0[];
  categoryMeta?: Array<{
    id: string;
    slug: string;
    labelFa: string;
  }>;
  logoUrl?: string | null;
  coverUrl?: string | null;
  cityName?: string | null;
  provinceName?: string | null;
  locationLabel?: string | null;
  presenceSharingEnabled?: boolean;
  offerings?: ServiceOffering[];
};

export type ServiceRequestVisibility = "OPEN" | "DIRECT";
export type ServiceRequestStatus =
  | "DRAFT"
  | "PENDING_ADMIN"
  | "OPEN"
  | "QUOTED"
  | "ACCEPTED"
  | "IN_PROGRESS"
  | "COMPLETED"
  | "CANCELLED"
  | "EXPIRED";
export type ServiceQuoteStatus = "PENDING" | "ACCEPTED" | "REJECTED" | "WITHDRAWN";

export type ServiceJobQuote = {
  id: number;
  requestId: number;
  businessId: number;
  offeringId?: number | null;
  price: string | number;
  pricingBasis?: ServicePricingBasis | string | null;
  currency?: string | null;
  message?: string | null;
  status: ServiceQuoteStatus;
  specialtyJson?: Record<string, unknown> | null;
  proposedWindowFrom?: string | null;
  proposedWindowTo?: string | null;
  includesOperator?: boolean | null;
  acceptedAt?: string | null;
  rejectedAt?: string | null;
  withdrawnAt?: string | null;
  createdAt: string;
  updatedAt?: string;
  business?: {
    id: number;
    name?: string | null;
    slug?: string | null;
    logoUrl?: string | null;
  } | null;
  media?: Array<{ id?: number; path: string; url?: string | null; mediaKind?: string }>;
};

export type ServiceJobRequest = {
  id: number;
  publicId?: string;
  requesterUserId: number;
  category: ServiceCategoryPhase0 | string;
  visibility: ServiceRequestVisibility;
  targetBusinessId?: number | null;
  targetOfferingId?: number | null;
  title: string;
  description?: string | null;
  provinceId?: number | null;
  cityId?: number | null;
  cityName?: string | null;
  provinceName?: string | null;
  locationLabel?: string | null;
  jobLatitude?: number | string | null;
  jobLongitude?: number | string | null;
  jobAddress?: string | null;
  windowFrom?: string | null;
  windowTo?: string | null;
  areaHectare?: number | string | null;
  estimatedDurationHours?: number | string | null;
  preferredPricingBasis?: ServicePricingBasis | string | null;
  budgetAmount?: number | string | null;
  specialtyJson?: Record<string, unknown> | null;
  status: ServiceRequestStatus;
  approvalStatus?: string | null;
  acceptedQuoteId?: number | null;
  deadlineAt?: string | null;
  expiresAt?: string | null;
  startedAt?: string | null;
  completedAt?: string | null;
  cancelledAt?: string | null;
  cancelReason?: string | null;
  quoteCount?: number | null;
  requesterUnread?: boolean;
  providerUnread?: boolean;
  createdAt: string;
  updatedAt?: string;
  quotes?: ServiceJobQuote[];
  media?: Array<{ id?: number; path: string; url?: string | null; mediaKind?: string }>;
  conversationPublicId?: string | null;
};

export const SERVICE_REQUEST_VISIBILITY_LABELS: Record<ServiceRequestVisibility, string> = {
  OPEN: "عمومی",
  DIRECT: "مستقیم",
};

export const SERVICE_REQUEST_STATUS_LABELS: Record<ServiceRequestStatus, string> = {
  DRAFT: "پیش‌نویس",
  PENDING_ADMIN: "در انتظار بررسی",
  OPEN: "باز",
  QUOTED: "پیشنهاد دارد",
  ACCEPTED: "پذیرفته‌شده",
  IN_PROGRESS: "در حال انجام",
  COMPLETED: "تکمیل‌شده",
  CANCELLED: "لغو شده",
  EXPIRED: "منقضی",
};

export const SERVICE_QUOTE_STATUS_LABELS: Record<ServiceQuoteStatus, string> = {
  PENDING: "در انتظار",
  ACCEPTED: "پذیرفته‌شده",
  REJECTED: "رد شده",
  WITHDRAWN: "پس گرفته‌شده",
};

export type { ApiResponse, PaginatedPayload };

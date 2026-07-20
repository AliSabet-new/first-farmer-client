export type EquipmentKind = "DRONE" | "COMBINE";
export type EquipmentMode = "SERVICE" | "RENTAL";
export type EquipmentPricingBasis = "PER_HECTARE" | "PER_HOUR" | "PER_DAY" | "FIXED";
export type EquipmentOfferingStatus = "ACTIVE" | "INACTIVE";
export type DroneOperationType = "SPRAYING" | "SEEDING" | "MONITORING" | "MAPPING" | "OTHER";
export type EquipmentRequestVisibility = "OPEN_BID" | "DIRECT";
export type EquipmentRequestStatus = "OPEN" | "QUOTED" | "ACCEPTED" | "COMPLETED" | "CANCELLED";
export type EquipmentQuoteStatus = "PENDING" | "ACCEPTED" | "REJECTED" | "WITHDRAWN";

export type EquipmentImage = {
  path: string;
  originalName?: string;
  mimeType?: string;
  size?: number;
  url?: string | null;
};

export type EquipmentOffering = {
  id: number;
  businessId: number;
  equipmentKind: EquipmentKind;
  title: string;
  description?: string | null;
  modes: EquipmentMode[];
  latitude: number;
  longitude: number;
  provinceId?: number | null;
  cityId?: number | null;
  cityName?: string | null;
  provinceName?: string | null;
  serviceRadiusKm?: number | null;
  pricingBasis: EquipmentPricingBasis;
  priceRate: string | number;
  includesOperator: boolean;
  isAvailable: boolean;
  status: EquipmentOfferingStatus;
  brand?: string | null;
  model?: string | null;
  manufactureYear?: number | null;
  droneFlightHours?: number | null;
  payloadKg?: number | null;
  tankCapacityL?: number | null;
  coverageHectaresPerHour?: number | null;
  operationTypes?: DroneOperationType[];
  certificationNotes?: string | null;
  operatingHours?: number | null;
  horsepower?: number | null;
  headerWidthM?: number | null;
  supportedCrops?: string[];
  grainCapacityKg?: number | null;
  images?: EquipmentImage[];
  coverImage?: string | null;
  businessName?: string | null;
  businessSlug?: string | null;
  businessPhone?: string | null;
  distanceKm?: number | null;
  promotionTier?: number;
  promotionUntil?: string | null;
  promotionDiscountPercent?: number | null;
  promotionBadgeLabel?: string | null;
  promotionIsSpecialSale?: boolean;
  promotionIsQuickSale?: boolean;
  publishedAt?: string | null;
  createdAt?: string;
  updatedAt?: string;
};

export type EquipmentMarker = {
  id: number;
  businessId: number;
  equipmentKind: EquipmentKind;
  title: string;
  modes: EquipmentMode[];
  latitude: number;
  longitude: number;
  priceRate: string | number;
  pricingBasis: EquipmentPricingBasis;
  includesOperator: boolean;
  isAvailable: boolean;
  brand?: string | null;
  model?: string | null;
  coverImage?: string | null;
  businessName?: string | null;
  businessSlug?: string | null;
  distanceKm?: number | null;
};

export type EquipmentQuote = {
  id: number;
  requestId: number;
  providerUserId: number;
  businessId?: number | null;
  offeringId?: number | null;
  quotedPrice: string | number;
  message?: string | null;
  status: EquipmentQuoteStatus;
  businessName?: string | null;
  businessSlug?: string | null;
  createdAt: string;
};

export type EquipmentOrderStatus = "PENDING" | "CONFIRMED" | "COMPLETED" | "CANCELLED";

export type EquipmentOrder = {
  id: number;
  requestId: number;
  quoteId: number;
  businessId: number;
  requesterUserId: number;
  providerUserId: number;
  agreedPrice: string | number;
  status: EquipmentOrderStatus;
  requestTitle?: string | null;
  equipmentKind?: EquipmentKind | null;
  business?: {
    id: number;
    name: string;
    slug?: string | null;
    contactPhone?: string | null;
  } | null;
  role: "BUYER" | "PROVIDER";
  createdAt?: string;
};

export type EquipmentRequest = {
  id: number;
  userId: number;
  equipmentKind: EquipmentKind;
  visibility: EquipmentRequestVisibility;
  mode: EquipmentMode;
  targetBusinessId?: number | null;
  targetOfferingId?: number | null;
  title: string;
  description?: string | null;
  provinceId?: number | null;
  cityId?: number | null;
  provinceName?: string | null;
  cityName?: string | null;
  latitude?: number | null;
  longitude?: number | null;
  radiusKm?: number | null;
  acreageHectares?: number | null;
  crop?: string | null;
  operationType?: DroneOperationType | null;
  rentalDays?: number | null;
  requiresOperator: boolean;
  neededFrom?: string | null;
  neededTo?: string | null;
  status: EquipmentRequestStatus;
  quotes?: EquipmentQuote[];
  createdAt: string;
};

export const EQUIPMENT_REQUEST_STATUS_LABELS: Record<EquipmentRequestStatus, string> = {
  OPEN: "باز",
  QUOTED: "پیشنهاد دارد",
  ACCEPTED: "پذیرفته‌شده",
  COMPLETED: "تکمیل‌شده",
  CANCELLED: "لغو شده",
};

export const EQUIPMENT_QUOTE_STATUS_LABELS: Record<EquipmentQuoteStatus, string> = {
  PENDING: "در انتظار",
  ACCEPTED: "پذیرفته‌شده",
  REJECTED: "رد شده",
  WITHDRAWN: "پس گرفته‌شده",
};

export const EQUIPMENT_ORDER_STATUS_LABELS: Record<EquipmentOrderStatus, string> = {
  PENDING: "در انتظار تأیید",
  CONFIRMED: "تأیید شده",
  COMPLETED: "تکمیل شده",
  CANCELLED: "لغو شده",
};

export const EQUIPMENT_KIND_LABELS: Record<EquipmentKind, string> = {
  DRONE: "پهپاد / درون",
  COMBINE: "کمباین",
};

export const EQUIPMENT_MODE_LABELS: Record<EquipmentMode, string> = {
  SERVICE: "سرویس با اپراتور",
  RENTAL: "اجاره ماشین",
};

export const PRICING_BASIS_LABELS: Record<EquipmentPricingBasis, string> = {
  PER_HECTARE: "هر هکتار",
  PER_HOUR: "هر ساعت",
  PER_DAY: "هر روز",
  FIXED: "قیمت ثابت",
};

export const EQUIPMENT_AVAILABILITY_LABELS = {
  available: "آماده کار",
  busy: "مشغول",
} as const;

export const OPERATION_TYPE_LABELS: Record<DroneOperationType, string> = {
  SPRAYING: "سم‌پاشی",
  SEEDING: "بذرپاشی",
  MONITORING: "پایش",
  MAPPING: "نقشه‌برداری",
  OTHER: "سایر",
};

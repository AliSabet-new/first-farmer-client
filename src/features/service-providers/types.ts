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
  identity?: {
    nationalId: string;
    fatherName?: string;
    referralCode?: string | null;
  };
};

/** Owner hub profile (from /me/business.service compat or public serialize). */
export type ServiceProfileMine = {
  id: number;
  serviceProfileId?: number;
  /** @deprecated Prefer id / serviceProfileId */
  businessId?: number;
  slug: string;
  status: "ACTIVE" | "INACTIVE" | string;
  /** Admin deactivate reason — shown to owner while inactive. */
  statusReason?: string | null;
  trustLevel?: number;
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
  contactPhone?: string | null;
  whatsappPhone?: string | null;
  websiteUrl?: string | null;
  instagramUrl?: string | null;
  telegramUrl?: string | null;
  logoPath?: string | null;
  logoUrl?: string | null;
  coverPath?: string | null;
  coverUrl?: string | null;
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
  publishedAt?: string | null;
  createdAt?: string;
  updatedAt?: string;
};

/** @deprecated Alias while hubs still read .service as business child */
export type ServiceBusinessChildProfile = ServiceProfileMine;

export type ServicePricingBasis =
  | "PER_HECTARE"
  | "PER_HOUR"
  | "PER_DAY"
  | "PER_JOB"
  | "FIXED";

export const SERVICE_PRICING_BASIS_LABELS: Record<ServicePricingBasis, string> = {
  PER_HECTARE: "هر هکتار",
  PER_HOUR: "هر ساعت",
  PER_DAY: "هر روز",
  PER_JOB: "هر کار",
  FIXED: "قیمت ثابت",
};

export type ServiceOfferingStatus = "ACTIVE" | "INACTIVE" | "DRAFT";

/** Rate card (نرخ‌نامه) — not a product listing. */
export type ServiceOffering = {
  id: number;
  serviceProfileId?: number;
  /** @deprecated Prefer serviceProfileId */
  businessId?: number;
  category: ServiceCategoryPhase0;
  categoryMeta?: {
    id: string;
    slug: string;
    labelFa: string;
    locationPolicy?: string;
  };
  title: string;
  description?: string | null;
  status: ServiceOfferingStatus | string;
  isAvailable?: boolean;
  pricingBasis?: ServicePricingBasis | string | null;
  priceRate?: string | number | null;
  currency?: string | null;
  specialtyJson?: Record<string, unknown> | null;
  coverPath?: string | null;
  coverUrl?: string | null;
  media?: {
    coverUrl?: string | null;
    gallery?: Array<{ path: string; url: string }>;
  };
  provider?: {
    id: number;
    name?: string | null;
    slug?: string | null;
    logoUrl?: string | null;
  } | null;
  /** @deprecated Prefer provider */
  business?: {
    id: number;
    name?: string | null;
    slug?: string | null;
    logoUrl?: string | null;
  } | null;
  createdAt?: string;
  updatedAt?: string;
};

export type ServiceMarker = {
  id: number;
  serviceProfileId?: number;
  offeringId?: number | null;
  /** @deprecated Prefer serviceProfileId */
  businessId?: number;
  title: string;
  category: ServiceCategoryPhase0;
  latitude: number;
  longitude: number;
  priceRate?: string | number | null;
  pricingBasis?: string | null;
  distanceKm?: number | null;
  coverUrl?: string | null;
  name?: string | null;
  slug?: string | null;
  logoUrl?: string | null;
  businessName?: string | null;
  business?: {
    name?: string | null;
    slug?: string | null;
    logoUrl?: string | null;
  } | null;
  cityName?: string | null;
  /** Work presence: AVAILABLE | BUSY | OFFLINE (LIVE), or STATIC for home-base pin */
  status?: string;
  isAvailable?: boolean;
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

export type ServiceRequestKind = "OPEN_REQUEST" | "DIRECT_INQUIRY";

export type ServiceAvailabilitySlotStatus =
  | "FREE"
  | "HELD"
  | "BOOKED"
  | "BLOCKED";

export type ServiceOutageStatus = "ACTIVE" | "RESOLVED" | "CANCELLED";

export type ServiceAvailabilitySlot = {
  id: number;
  serviceProfileId: number;
  /** @deprecated Prefer serviceProfileId */
  businessId?: number;
  startsAt: string;
  endsAt: string;
  status: ServiceAvailabilitySlotStatus;
  heldByQuoteId?: number | null;
  bookedByRequestId?: number | null;
  outageId?: number | null;
  note?: string | null;
  /** Nested job when this BOOKED slot is tied to a marketplace request. */
  job?: {
    id: number;
    title: string;
    status: string;
    category?: string;
    jobLatitude?: string | null;
    jobLongitude?: string | null;
    conversationPublicId?: string | null;
    proposedRescheduleFrom?: string | null;
    proposedRescheduleTo?: string | null;
    delayNote?: string | null;
  } | null;
  createdAt?: string;
  updatedAt?: string;
};

export type ServiceEquipmentOutage = {
  id: number;
  serviceProfileId: number;
  /** @deprecated Prefer serviceProfileId */
  businessId?: number;
  startsAt: string;
  endsAt: string;
  status: ServiceOutageStatus;
  reason?: string | null;
  createdAt?: string;
  updatedAt?: string;
  delayedJobIds?: number[];
  /** Jobs pushed to DELAYED by this outage — provider must propose a new time. */
  delayedJobs?: Array<{ id: number; title: string }>;
};

export type ServiceProviderPublic = {
  id: number;
  serviceProfileId?: number;
  slug: string;
  kind?: "SERVICE";
  name: string;
  displayName?: string | null;
  description?: string | null;
  trustLevel?: number;
  categories?: ServiceCategoryPhase0[];
  categoryMeta?: Array<{
    id: string;
    slug: string;
    labelFa: string;
    locationPolicy?: string;
    supportsLivePresence?: boolean;
  }>;
  specialtyPayload?: Record<string, unknown> | null;
  matchedListingTitles?: string[];
  greenhouseCard?: {
    stockLine: string | null;
    capacityLine: string | null;
    spaceLine: string | null;
    offeringCount?: number;
    matchedTitles?: string[];
    offerings?: Array<{
      id: number;
      source: "inventory" | "pool";
      kind: "STOCK" | "SEED" | "CAPACITY" | "SPACE";
      crop: string | null;
      variety: string | null;
      unit: string;
      available: number;
      priceAmount: number | null;
      cellsPerTray: number | null;
    }>;
  } | null;
  greenhouse?: {
    inventory: Array<{
      id: number;
      crop: string;
      variety?: string | null;
      plantKind: string;
      supplyMode?: "STOCK" | "SEED_TO_SEEDLING";
      stage: string;
      unit: string;
      cellsPerTray?: number | null;
      containerLabel?: string | null;
      minOrderQty?: number | null;
      substrate?: string | null;
      available: number;
      readyFrom?: string | null;
      priceAmount?: number | null;
      listingStatus?: string | null;
    }>;
    capacity: Array<{
      id: number;
      intent: string;
      crop?: string | null;
      variety?: string | null;
      unit: string;
      available: number;
      windowFrom?: string | null;
      windowTo?: string | null;
      status?: string | null;
    }>;
  } | null;
  coverageProvinceIds?: number[];
  coverageNationwide?: boolean;
  coverageNotes?: string | null;
  defaultServiceRadiusKm?: number | null;
  yearsOfExperience?: number | null;
  interestTags?: string[];
  contactPhone?: string | null;
  whatsappPhone?: string | null;
  websiteUrl?: string | null;
  instagramUrl?: string | null;
  telegramUrl?: string | null;
  address?: string | null;
  latitude?: number | string | null;
  longitude?: number | string | null;
  logoPath?: string | null;
  coverPath?: string | null;
  logoUrl?: string | null;
  coverUrl?: string | null;
  galleryPaths?: string[];
  media?: {
    logoUrl?: string | null;
    coverUrl?: string | null;
    gallery?: Array<{ path: string; url: string }>;
    galleryUrls?: string[];
    videoPublicId?: string | null;
    video?: {
      publicId: string;
      title?: string | null;
      status?: string;
      playerUrl?: string | null;
      hlsUrl?: string | null;
      mp4Url?: string | null;
      thumbnailUrl?: string | null;
      durationSec?: number | null;
    } | null;
  };
  cityName?: string | null;
  provinceName?: string | null;
  locationLabel?: string | null;
  presenceSharingEnabled?: boolean;
  publishedAt?: string | null;
  /** Phase 1: always empty on public profile. Phase 3 may expose paid-reserve windows. */
  freeWindows?: ServiceAvailabilitySlot[];
  outages?: ServiceEquipmentOutage[];
  activeOutage?: ServiceEquipmentOutage | null;
  offerings?: ServiceOffering[];
};

/** Kept for Phase 3 public reserve availability; unused in Phase 1 client. */
export type ServicePublicAvailability = {
  serviceProfileId: number;
  data: ServiceAvailabilitySlot[];
  outages?: ServiceEquipmentOutage[];
  activeOutage?: ServiceEquipmentOutage | null;
};

/** @deprecated Prefer ServiceRequestKind */
export type ServiceRequestVisibility = "OPEN" | "DIRECT";

export type ServiceRequestStatus =
  | "DRAFT"
  | "PENDING_ADMIN"
  | "OPEN"
  | "QUOTED"
  | "ACCEPTED"
  | "DELAYED"
  | "IN_PROGRESS"
  | "COMPLETED"
  | "CANCELLED"
  | "EXPIRED";

export type ServiceQuoteStatus = "PENDING" | "ACCEPTED" | "REJECTED" | "WITHDRAWN";

export type ServiceJobQuote = {
  id: number;
  requestId: number;
  serviceProfileId?: number;
  /** @deprecated Prefer serviceProfileId */
  businessId?: number;
  offeringId?: number | null;
  price: string | number;
  pricingBasis?: ServicePricingBasis | string | null;
  currency?: string | null;
  message?: string | null;
  status: ServiceQuoteStatus;
  specialtyJson?: Record<string, unknown> | null;
  proposedWindowFrom?: string | null;
  proposedWindowTo?: string | null;
  availabilitySlotId?: number | null;
  includesOperator?: boolean | null;
  acceptedAt?: string | null;
  rejectedAt?: string | null;
  withdrawnAt?: string | null;
  createdAt: string;
  updatedAt?: string;
  provider?: {
    id: number;
    name?: string | null;
    slug?: string | null;
    logoUrl?: string | null;
  } | null;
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
  kind?: ServiceRequestKind;
  /** @deprecated Prefer kind — OPEN_REQUEST→OPEN · DIRECT_INQUIRY→DIRECT */
  visibility?: ServiceRequestVisibility;
  targetServiceProfileId?: number | null;
  /** @deprecated Prefer targetServiceProfileId */
  targetBusinessId?: number | null;
  targetOfferingId?: number | null;
  acceptedServiceProfileId?: number | null;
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
  windowFlexible?: boolean;
  areaHectare?: number | string | null;
  estimatedDurationHours?: number | string | null;
  preferredPricingBasis?: ServicePricingBasis | string | null;
  budgetAmount?: number | string | null;
  specialtyJson?: Record<string, unknown> | null;
  status: ServiceRequestStatus;
  approvalStatus?: string | null;
  acceptedQuoteId?: number | null;
  bookedSlotId?: number | null;
  deadlineAt?: string | null;
  expiresAt?: string | null;
  startedAt?: string | null;
  completedAt?: string | null;
  cancelledAt?: string | null;
  cancelReason?: string | null;
  /** Who cancelled: REQUESTER (owner) or PROVIDER. */
  cancelledBy?: "REQUESTER" | "PROVIDER" | null;
  delayedAt?: string | null;
  delayNote?: string | null;
  proposedRescheduleFrom?: string | null;
  proposedRescheduleTo?: string | null;
  quoteCount?: number | null;
  requesterUnread?: boolean;
  providerUnread?: boolean;
  createdAt: string;
  updatedAt?: string;
  quotes?: ServiceJobQuote[];
  media?: Array<{ id?: number; path: string; url?: string | null; mediaKind?: string }>;
  conversationPublicId?: string | null;
  /** Viewer-specific: cancel allowed before work starts (server-enforced). */
  canCancel?: boolean;
  cancelBlockedReason?: string | null;
  /** True when cancel needs an explicit reason (after accept). */
  cancelReasonRequired?: boolean;
  /** Owner may reopen an expired no-bid request for another 72h. */
  canRepost?: boolean;
};

/** True when the farmer targeted one provider (`targetServiceProfileId`). */
export const isTargetedServiceRequest = (
  row: Pick<ServiceJobRequest, "targetServiceProfileId" | "targetBusinessId" | "kind" | "visibility">,
): boolean => {
  const target = row.targetServiceProfileId ?? row.targetBusinessId ?? null;
  if (target != null && target > 0) return true;
  if (row.kind === "DIRECT_INQUIRY" || row.visibility === "DIRECT") return true;
  return false;
};

export const resolveServiceRequestKind = (
  row: Pick<ServiceJobRequest, "kind" | "visibility" | "targetServiceProfileId" | "targetBusinessId">,
): ServiceRequestKind =>
  isTargetedServiceRequest(row) ? "DIRECT_INQUIRY" : "OPEN_REQUEST";

/** Single product label — targeting is optional, not a separate product. */
export const SERVICE_REQUEST_KIND_LABELS: Record<ServiceRequestKind, string> = {
  OPEN_REQUEST: "درخواست خدمت",
  DIRECT_INQUIRY: "درخواست خدمت",
};

/** @deprecated Prefer SERVICE_REQUEST_KIND_LABELS */
export const SERVICE_REQUEST_VISIBILITY_LABELS: Record<ServiceRequestVisibility, string> = {
  OPEN: "درخواست خدمت",
  DIRECT: "درخواست خدمت",
};

export const SERVICE_REQUEST_STATUS_LABELS: Record<ServiceRequestStatus, string> = {
  DRAFT: "پیش‌نویس",
  PENDING_ADMIN: "در انتظار بررسی",
  OPEN: "باز",
  QUOTED: "پیشنهاد دارد",
  ACCEPTED: "پذیرفته‌شده",
  DELAYED: "تأخیریافته",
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

export const SERVICE_SLOT_STATUS_LABELS: Record<ServiceAvailabilitySlotStatus, string> = {
  FREE: "آزاد",
  HELD: "نگه‌داشته",
  BOOKED: "برنامه‌ریزی‌شده",
  BLOCKED: "مسدود",
};

export const SERVICE_OUTAGE_STATUS_LABELS: Record<ServiceOutageStatus, string> = {
  ACTIVE: "فعال",
  RESOLVED: "رفع‌شده",
  CANCELLED: "لغو شده",
};

/** Map / LIVE presence — product language, not tech jargon. */
export type ServicePresenceStatus = "AVAILABLE" | "BUSY" | "OFFLINE";

export const SERVICE_PRESENCE_STATUS_LABELS: Record<ServicePresenceStatus, string> = {
  AVAILABLE: "آزاد برای کار",
  BUSY: "مشغول / در حال کار",
  OFFLINE: "پنهان از نقشه",
};

export const SERVICE_PRESENCE_STATUS_HINTS: Record<ServicePresenceStatus, string> = {
  AVAILABLE: "روی نقشه دیده می‌شوید و قابل استخدام هستید",
  BUSY: "الان در حال کار هستید",
  OFFLINE: "عمداً از نقشه برداشته‌اید تا کسی سراغتان نیاید",
};

export const formatServiceDate = (iso?: string | null) => {
  if (!iso) return null;
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return null;
  return date.toLocaleDateString("fa-IR-u-ca-persian", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
};

export const resolveServiceShowEndsAt = (
  request: Pick<ServiceJobRequest, "expiresAt" | "deadlineAt">,
) => request.expiresAt ?? request.deadlineAt ?? null;

export const formatServiceDeadlineRemaining = (iso?: string | null) => {
  if (!iso) return null;
  const end = new Date(iso);
  if (Number.isNaN(end.getTime())) return null;
  const ms = end.getTime() - Date.now();
  if (ms <= 0) return "مهلت تمام شده";
  const hours = Math.floor(ms / (60 * 60 * 1000));
  const days = Math.floor(hours / 24);
  if (days >= 1) {
    const remHours = hours % 24;
    return remHours > 0
      ? `${days.toLocaleString("fa-IR")} روز و ${remHours.toLocaleString("fa-IR")} ساعت مانده`
      : `${days.toLocaleString("fa-IR")} روز مانده`;
  }
  if (hours >= 1) {
    return `${hours.toLocaleString("fa-IR")} ساعت مانده`;
  }
  const mins = Math.max(1, Math.ceil(ms / (60 * 1000)));
  return `${mins.toLocaleString("fa-IR")} دقیقه مانده`;
};

export const canRepostServiceJobClient = (
  request: Pick<ServiceJobRequest, "status" | "quoteCount" | "canRepost" | "expiresAt" | "deadlineAt">,
) => {
  if (typeof request.canRepost === "boolean") return request.canRepost;
  if (Number(request.quoteCount ?? 0) > 0) return false;
  if (request.status === "EXPIRED") return true;
  const ends = resolveServiceShowEndsAt(request);
  if (!ends || !["OPEN", "QUOTED"].includes(request.status)) return false;
  return new Date(ends).getTime() <= Date.now();
};

const isLocalMidnight = (date: Date) =>
  date.getHours() === 0 &&
  date.getMinutes() === 0 &&
  date.getSeconds() === 0 &&
  date.getMilliseconds() === 0;

const formatLocalServiceDay = (date: Date) =>
  date.toLocaleDateString("fa-IR-u-ca-persian", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });

const formatLocalServiceClock = (date: Date) =>
  date.toLocaleTimeString("fa-IR", {
    hour: "2-digit",
    minute: "2-digit",
  });

/** Inclusive day or timed label for [from, to) windows. */
export const formatServiceWindow = (from?: string | null, to?: string | null) => {
  const fromDate = from ? new Date(from) : null;
  let toDate = to ? new Date(to) : null;
  if (fromDate && Number.isNaN(fromDate.getTime())) return null;
  if (toDate && Number.isNaN(toDate.getTime())) toDate = null;

  const exclusiveMidnightEnd = Boolean(toDate && isLocalMidnight(toDate));
  // Slot / request ends are exclusive next-day midnight → show last included day.
  if (toDate && exclusiveMidnightEnd) {
    toDate = new Date(
      toDate.getFullYear(),
      toDate.getMonth(),
      toDate.getDate() - 1,
    );
  }

  const a = fromDate ? formatLocalServiceDay(fromDate) : null;
  const b = toDate ? formatLocalServiceDay(toDate) : null;
  const timed =
    fromDate &&
    toDate &&
    a === b &&
    (!isLocalMidnight(fromDate) || !exclusiveMidnightEnd);

  if (timed && fromDate && to && !Number.isNaN(new Date(to).getTime())) {
    const endClock = new Date(to);
    return `${a}، ${formatLocalServiceClock(fromDate)}–${formatLocalServiceClock(endClock)}`;
  }

  if (a && b) return a === b ? a : `${a} تا ${b}`;
  return a ?? b ?? null;
};

/** @deprecated Prefer formatServiceWindow — shows clock when not full-day. */
export const formatServiceDateTime = (iso?: string | null) => formatServiceDate(iso);

export type CalendarDayState =
  | "FREE"
  | "BOOKED"
  | "BLOCKED"
  | "OUTAGE"
  | "UNSET";

export type { ApiResponse, PaginatedPayload };

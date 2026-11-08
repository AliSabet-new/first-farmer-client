import {
  normalizeProcessStatus,
  type OwnerProductProcessStatus,
} from "@/features/products/utils/process-status";

export const PRE_SALE_DAYS_DEFAULT = 15;
export const PRE_SALE_DAYS_MIN = 15;
export const PRE_SALE_DAYS_MAX = 30;

/** آماده برداشت becomes در حال برداشت after this many days. Not replaced by the optional window. */
export const READY_TO_HARVEST_FLIP_DAYS = 2;
export const HARVEST_WINDOW_DAYS_MIN = 1;
export const HARVEST_WINDOW_DAYS_MAX = 90;

const HARVEST_WINDOW_DEFAULTS = {
  READY_TO_HARVEST: 15,
  HARVESTING: 15,
  HARVESTED: 30,
} as const;

export type HarvestWindowStatus = keyof typeof HARVEST_WINDOW_DEFAULTS;

function asHarvestWindowStatus(processStatus?: string | null): HarvestWindowStatus | null {
  const status = normalizeProcessStatus(processStatus);
  if (!status || !(status in HARVEST_WINDOW_DEFAULTS)) return null;
  return status as HarvestWindowStatus;
}

export function usesHarvestWindow(processStatus?: string | null): processStatus is HarvestWindowStatus {
  return asHarvestWindowStatus(processStatus) != null;
}

export function defaultHarvestWindowDays(processStatus?: string | null): number | null {
  const status = asHarvestWindowStatus(processStatus);
  if (!status) return null;
  return HARVEST_WINDOW_DEFAULTS[status];
}

/** Empty or out of range means "use the status default". */
export function normalizeOptionalHarvestWindowDays(value?: number | null): number | null {
  if (value == null || !Number.isFinite(value)) return null;
  const rounded = Math.round(value);
  if (rounded < HARVEST_WINDOW_DAYS_MIN || rounded > HARVEST_WINDOW_DAYS_MAX) return null;
  return rounded;
}

export function resolveHarvestWindowDays(
  processStatus?: string | null,
  customDays?: number | null,
): number | null {
  const fallback = defaultHarvestWindowDays(processStatus);
  if (fallback == null) return null;
  return normalizeOptionalHarvestWindowDays(customDays) ?? fallback;
}

export function harvestWindowHint(processStatus?: string | null): string {
  const days = defaultHarvestWindowDays(processStatus);
  if (days == null) return "";
  const status = asHarvestWindowStatus(processStatus);
  if (status === "READY_TO_HARVEST") {
    return `خالی بماند: ${days} روز نمایش. بعد از ${READY_TO_HARVEST_FLIP_DAYS} روز برچسب «در حال برداشت» می‌شود. حداکثر ${HARVEST_WINDOW_DAYS_MAX} روز.`;
  }
  if (status === "HARVESTED") {
    return `خالی بماند: ${days} روز، بعد از آن «استعلام موجودی». حداکثر ${HARVEST_WINDOW_DAYS_MAX} روز.`;
  }
  return `خالی بماند: ${days} روز، بعد از آن «پایان برداشت / استعلام موجودی». حداکثر ${HARVEST_WINDOW_DAYS_MAX} روز.`;
}

export type ProductListingDates = {
  harvestedAt?: string | Date | null;
  publishedAt?: string | Date | null;
  createdAt?: string | Date | null;
  processStatus?: string | null;
  preSaleDays?: number | null;
  harvestWindowDays?: number | null;
};

/** One shape for every card, map pin, and detail clock. */
export function productListingDates(input: ProductListingDates): ProductListingDates {
  return {
    processStatus: input.processStatus ?? null,
    harvestedAt: input.harvestedAt ?? null,
    publishedAt: input.publishedAt ?? null,
    createdAt: input.createdAt ?? null,
    preSaleDays: input.preSaleDays ?? null,
    harvestWindowDays: input.harvestWindowDays ?? null,
  };
}

export type ProductHarvestingInfo = {
  daysRemaining: number | null;
  isHarvestingFinished: boolean;
};

function startOfDay(value: Date): Date {
  const date = new Date(value);
  date.setHours(0, 0, 0, 0);
  return date;
}

function parseDateOnly(value: string | Date | null | undefined): Date | null {
  if (value == null || value === "") return null;
  const date =
    typeof value === "string" && value.length >= 10
      ? startOfDay(new Date(`${value.slice(0, 10)}T00:00:00`))
      : startOfDay(new Date(value));
  return Number.isNaN(date.getTime()) ? null : date;
}

function daysSinceListingStart(
  publishedAt?: string | Date | null,
  createdAt?: string | Date | null,
): number | null {
  const date = parseDateOnly(publishedAt) ?? parseDateOnly(createdAt);
  if (!date) return null;
  const today = startOfDay(new Date());
  return Math.floor((today.getTime() - date.getTime()) / (24 * 60 * 60 * 1000));
}

export function isHarvestingTimeReached(harvestedAt?: string | Date | null): boolean {
  const harvestDate = parseDateOnly(harvestedAt);
  if (!harvestDate) return false;
  const today = startOfDay(new Date());
  return harvestDate.getTime() <= today.getTime();
}

function isReadyToHarvestShowingAsHarvesting(
  processStatus: OwnerProductProcessStatus | null,
  publishedAt?: string | Date | null,
  createdAt?: string | Date | null,
): boolean {
  if (processStatus !== "READY_TO_HARVEST") return false;
  const days = daysSinceListingStart(publishedAt, createdAt);
  return days != null && days >= READY_TO_HARVEST_FLIP_DAYS;
}

/** آماده برداشت → در حال برداشت after 2 days; harvest date reached → در حال برداشت. */
export function resolveEffectiveProcessStatus(input: ProductListingDates): OwnerProductProcessStatus | null {
  const status = normalizeProcessStatus(input.processStatus);

  if (isReadyToHarvestShowingAsHarvesting(status, input.publishedAt, input.createdAt)) {
    return "HARVESTING";
  }

  if (input.harvestedAt != null) {
    if (isHarvestingTimeReached(input.harvestedAt)) {
      if (status === "HARVESTED" || status === "HARVESTING") {
        return status;
      }
      return "HARVESTING";
    }
    if (!status) {
      return "BEFORE_HARVEST";
    }
  }

  return status;
}

export function normalizePreSaleDays(value?: number | null): number {
  if (value == null || !Number.isFinite(value)) return PRE_SALE_DAYS_DEFAULT;
  const rounded = Math.round(value);
  return Math.min(PRE_SALE_DAYS_MAX, Math.max(PRE_SALE_DAYS_MIN, rounded));
}

/**
 * Days after published_at / created_at when status expires into stock inquiry.
 * BEFORE_HARVEST uses harvestedAt + 15 days instead.
 */
export function getProcessStatusExpiryDays(
  processStatus?: string | null,
  preSaleDays?: number | null,
  harvestWindowDays?: number | null,
): number | null {
  const status = normalizeProcessStatus(processStatus);
  if (status === "PRE_SALE") return normalizePreSaleDays(preSaleDays);
  return resolveHarvestWindowDays(status, harvestWindowDays);
}

function isListingOlderThanOneMonth(
  publishedAt?: string | Date | null,
  createdAt?: string | Date | null,
): boolean {
  const date = parseDateOnly(publishedAt) ?? parseDateOnly(createdAt);
  if (!date) return false;
  const monthAgo = startOfDay(new Date());
  monthAgo.setMonth(monthAgo.getMonth() - 1);
  return date.getTime() < monthAgo.getTime();
}

function computeFixedStatusExpiry(
  expiryDays: number,
  publishedAt?: string | Date | null,
  createdAt?: string | Date | null,
): ProductHarvestingInfo {
  const listingStart = parseDateOnly(publishedAt) ?? parseDateOnly(createdAt);
  const today = startOfDay(new Date());

  if (!listingStart) {
    return { daysRemaining: null, isHarvestingFinished: false };
  }

  const endDate = new Date(listingStart);
  endDate.setDate(endDate.getDate() + expiryDays);

  return {
    daysRemaining: Math.ceil((endDate.getTime() - today.getTime()) / (24 * 60 * 60 * 1000)),
    isHarvestingFinished: today.getTime() > endDate.getTime(),
  };
}

function computeHarvestDateExpiry(harvestedAt: string | Date): ProductHarvestingInfo {
  const inputDate = parseDateOnly(harvestedAt);
  if (!inputDate) {
    return { daysRemaining: null, isHarvestingFinished: false };
  }

  const today = startOfDay(new Date());
  const endDate = new Date(inputDate);
  endDate.setDate(endDate.getDate() + 15);

  return {
    daysRemaining: Math.ceil((endDate.getTime() - today.getTime()) / (24 * 60 * 60 * 1000)),
    isHarvestingFinished: today.getTime() > endDate.getTime(),
  };
}

/**
 * Aval timing:
 * - PRE_SALE: preSaleDays (15–30) from published/created
 * - HARVESTED: harvestWindowDays or 30 days from published/created
 * - READY_TO_HARVEST / HARVESTING: harvestWindowDays or 15 days from published/created
 * - BEFORE_HARVEST: 15 days after harvestedAt
 */
export function computeProductHarvestingInfo(property: ProductListingDates): ProductHarvestingInfo {
  const normalizedStatus = resolveEffectiveProcessStatus(property);
  const fixedDays = getProcessStatusExpiryDays(
    normalizedStatus,
    property.preSaleDays,
    property.harvestWindowDays,
  );

  if (fixedDays != null) {
    return computeFixedStatusExpiry(fixedDays, property.publishedAt, property.createdAt);
  }

  if (
    property.harvestedAt != null &&
    (normalizedStatus === "BEFORE_HARVEST" || !normalizedStatus)
  ) {
    return computeHarvestDateExpiry(property.harvestedAt);
  }

  return {
    daysRemaining: null,
    isHarvestingFinished: isListingOlderThanOneMonth(property.publishedAt, property.createdAt),
  };
}

export function isProductListingExpired(property: ProductListingDates): boolean {
  return computeProductHarvestingInfo(property).isHarvestingFinished;
}

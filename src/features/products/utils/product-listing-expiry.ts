import {
  normalizeProcessStatus,
  type OwnerProductProcessStatus,
} from "@/features/products/utils/process-status";

export const PRE_SALE_DAYS_DEFAULT = 15;
export const PRE_SALE_DAYS_MIN = 1;
export const PRE_SALE_DAYS_MAX = 30;

/** آماده برداشت is a short automatic step, then در حال برداشت. */
export const READY_TO_HARVEST_FLIP_DAYS = 2;
export const HARVEST_DURATION_FALLBACK_DAYS = 15;
export const HARVEST_WINDOW_DAYS_MIN = 1;
export const HARVEST_WINDOW_DAYS_MAX = 60;
/** آماده ارسال. System setting — the seller does not type this. */
export const READY_TO_SHIP_DISPLAY_DAYS = 30;

const HARVEST_DURATION_STATUSES = ["BEFORE_HARVEST", "READY_TO_HARVEST", "HARVESTING"] as const;

export type HarvestWindowStatus = (typeof HARVEST_DURATION_STATUSES)[number];

function asHarvestWindowStatus(processStatus?: string | null): HarvestWindowStatus | null {
  const status = normalizeProcessStatus(processStatus);
  if (!status || !(HARVEST_DURATION_STATUSES as readonly string[]).includes(status)) return null;
  return status as HarvestWindowStatus;
}

export function usesHarvestWindow(processStatus?: string | null): processStatus is HarvestWindowStatus {
  return asHarvestWindowStatus(processStatus) != null;
}

export function defaultHarvestWindowDays(processStatus?: string | null): number | null {
  if (normalizeProcessStatus(processStatus) === "HARVESTED") return READY_TO_SHIP_DISPLAY_DAYS;
  if (!asHarvestWindowStatus(processStatus)) return null;
  return HARVEST_DURATION_FALLBACK_DAYS;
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
  if (normalizeProcessStatus(processStatus) === "HARVESTED") return READY_TO_SHIP_DISPLAY_DAYS;
  const fallback = defaultHarvestWindowDays(processStatus);
  if (fallback == null) return null;
  return normalizeOptionalHarvestWindowDays(customDays) ?? fallback;
}

export function harvestDurationFieldCopy(processStatus?: string | null): {
  title: string;
  hint: string;
} | null {
  const status = asHarvestWindowStatus(processStatus);
  if (status === "BEFORE_HARVEST") {
    return {
      title: "مدت تقریبی برداشت (روز)",
      hint: "مدت زمانی را وارد کنید که برداشت این محصول معمولاً طول می‌کشد. حداکثر ۶۰ روز. پس از شروع برداشت، محصول ۲ روز «آماده برداشت» می‌ماند و بعد برای همین مدت «در حال برداشت» نمایش داده می‌شود.",
    };
  }
  if (status === "READY_TO_HARVEST") {
    return {
      title: "مدت تقریبی برداشت (روز)",
      hint: `محصول ${READY_TO_HARVEST_FLIP_DAYS.toLocaleString("fa-IR")} روز با وضعیت آماده برداشت نمایش داده می‌شود، بعد برای این مدت در حال برداشت می‌ماند. حداکثر ۶۰ روز.`,
    };
  }
  if (status === "HARVESTING") {
    return {
      title: "مدت تقریبی برداشت (روز)",
      hint: "مدت زمانی را مشخص کنید که برداشت محصول ادامه خواهد داشت. حداکثر ۶۰ روز. پس از آن موجودی و قیمت استعلام می‌شود.",
    };
  }
  return null;
}

export function harvestWindowHint(processStatus?: string | null): string {
  return harvestDurationFieldCopy(processStatus)?.hint ?? "";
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

function addDays(date: Date, days: number): Date {
  const next = new Date(date);
  next.setDate(next.getDate() + days);
  return next;
}

function listingStartOf(input: ProductListingDates): Date | null {
  return parseDateOnly(input.publishedAt) ?? parseDateOnly(input.createdAt);
}

export function isHarvestingTimeReached(harvestedAt?: string | Date | null): boolean {
  const harvestDate = parseDateOnly(harvestedAt);
  if (!harvestDate) return false;
  return harvestDate.getTime() <= startOfDay(new Date()).getTime();
}

/** قبل از برداشت reaches آماده برداشت on the start date, then در حال برداشت after 2 days. */
export function resolveEffectiveProcessStatus(input: ProductListingDates): OwnerProductProcessStatus | null {
  const status = normalizeProcessStatus(input.processStatus);
  const today = startOfDay(new Date());
  const harvestDate = parseDateOnly(input.harvestedAt);

  if (status === "BEFORE_HARVEST") {
    if (!harvestDate || harvestDate.getTime() > today.getTime()) return "BEFORE_HARVEST";
    const readyUntil = addDays(harvestDate, READY_TO_HARVEST_FLIP_DAYS);
    return today.getTime() < readyUntil.getTime() ? "READY_TO_HARVEST" : "HARVESTING";
  }

  if (status === "READY_TO_HARVEST") {
    const anchor = harvestDate ?? listingStartOf(input);
    if (!anchor) return "READY_TO_HARVEST";
    const readyUntil = addDays(anchor, READY_TO_HARVEST_FLIP_DAYS);
    return today.getTime() < readyUntil.getTime() ? "READY_TO_HARVEST" : "HARVESTING";
  }

  if (!status && harvestDate) {
    return harvestDate.getTime() <= today.getTime() ? "HARVESTING" : "BEFORE_HARVEST";
  }

  return status;
}

export function normalizePreSaleDays(value?: number | null): number {
  if (value == null || !Number.isFinite(value)) return PRE_SALE_DAYS_DEFAULT;
  const rounded = Math.round(value);
  return Math.min(PRE_SALE_DAYS_MAX, Math.max(PRE_SALE_DAYS_MIN, rounded));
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

function remainingUntil(end: Date): ProductHarvestingInfo {
  const today = startOfDay(new Date());
  return {
    daysRemaining: Math.ceil((end.getTime() - today.getTime()) / (24 * 60 * 60 * 1000)),
    isHarvestingFinished: today.getTime() >= end.getTime(),
  };
}

/**
 * Timing:
 * - پیش‌فروش: seller days (1–30) from publish
 * - قبل از برداشت: until the start date, then 2 days آماده برداشت, then the harvest duration
 * - آماده برداشت / در حال برداشت chosen directly: 2-day ready step only for آماده برداشت, then harvest duration
 * - آماده ارسال: fixed system window from publish
 */
export function computeProductHarvestingInfo(property: ProductListingDates): ProductHarvestingInfo {
  const stored = normalizeProcessStatus(property.processStatus);
  const today = startOfDay(new Date());
  const start = listingStartOf(property);
  const harvestDate = parseDateOnly(property.harvestedAt);
  const duration =
    resolveHarvestWindowDays(
      stored === "BEFORE_HARVEST" || stored === "READY_TO_HARVEST" || stored === "HARVESTING"
        ? stored
        : "HARVESTING",
      property.harvestWindowDays,
    ) ?? HARVEST_DURATION_FALLBACK_DAYS;

  if (stored === "PRE_SALE") {
    if (!start) return { daysRemaining: null, isHarvestingFinished: false };
    return remainingUntil(addDays(start, normalizePreSaleDays(property.preSaleDays)));
  }

  if (stored === "HARVESTED") {
    if (!start) return { daysRemaining: null, isHarvestingFinished: false };
    return remainingUntil(addDays(start, READY_TO_SHIP_DISPLAY_DAYS));
  }

  if (stored === "BEFORE_HARVEST" || (!stored && harvestDate)) {
    if (!harvestDate) {
      return {
        daysRemaining: null,
        isHarvestingFinished: isListingOlderThanOneMonth(property.publishedAt, property.createdAt),
      };
    }
    if (harvestDate.getTime() > today.getTime()) {
      return {
        daysRemaining: Math.ceil((harvestDate.getTime() - today.getTime()) / (24 * 60 * 60 * 1000)),
        isHarvestingFinished: false,
      };
    }
    return remainingUntil(addDays(harvestDate, READY_TO_HARVEST_FLIP_DAYS + duration));
  }

  if (stored === "READY_TO_HARVEST") {
    const anchor = harvestDate ?? start;
    if (!anchor) return { daysRemaining: null, isHarvestingFinished: false };
    return remainingUntil(addDays(anchor, READY_TO_HARVEST_FLIP_DAYS + duration));
  }

  if (stored === "HARVESTING") {
    if (harvestDate) return remainingUntil(addDays(harvestDate, READY_TO_HARVEST_FLIP_DAYS + duration));
    if (!start) return { daysRemaining: null, isHarvestingFinished: false };
    return remainingUntil(addDays(start, duration));
  }

  return {
    daysRemaining: null,
    isHarvestingFinished: isListingOlderThanOneMonth(property.publishedAt, property.createdAt),
  };
}

export function isProductListingExpired(property: ProductListingDates): boolean {
  return computeProductHarvestingInfo(property).isHarvestingFinished;
}

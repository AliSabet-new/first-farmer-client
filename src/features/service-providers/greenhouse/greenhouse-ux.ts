/**
 * Greenhouse UX ↔ domain mapping (P0).
 * Backend enums stay internal; UI must only show farmer language.
 */

export type GreenhouseDomainIntent =
  | "BUY_INVENTORY"
  | "RESERVE_CAPACITY"
  | "RENT_SPACE"
  | "CUSTOM";

export type GreenhouseSupplyMode = "STOCK" | "SEED_TO_SEEDLING";

/** Farmer-facing need (need-first CTAs). */
export type GreenhouseNeedId =
  | "nursery"
  | "custom_production"
  | "rent_space"
  | "open_request";

export const GREENHOUSE_NEED_CTAS: Array<{
  id: GreenhouseNeedId;
  title: string;
  subtitle: string;
  intent: GreenhouseDomainIntent | "";
  supplyMode: GreenhouseSupplyMode | "";
  tab: "nursery" | "capacity" | "space" | "seed" | "";
}> = [
  {
    id: "nursery",
    title: "نشا و نهال",
    subtitle: "پیدا کردن نشای موردنیاز",
    intent: "BUY_INVENTORY",
    supplyMode: "",
    tab: "nursery",
  },
  {
    id: "custom_production",
    title: "سفارش تولید نشا",
    subtitle: "برای تاریخ موردنیازتان سفارش دهید",
    intent: "RESERVE_CAPACITY",
    supplyMode: "",
    tab: "capacity",
  },
  {
    id: "rent_space",
    title: "اجاره فضای گلخانه",
    subtitle: "فضای مناسب برای کشت پیدا کنید",
    intent: "RENT_SPACE",
    supplyMode: "",
    tab: "space",
  },
  {
    id: "open_request",
    title: "ثبت درخواست",
    subtitle: "اگر مورد مناسب پیدا نکردید، نیازتان را ثبت کنید",
    intent: "CUSTOM",
    supplyMode: "",
    tab: "",
  },
];

export const GREENHOUSE_INTENT_LABELS: Record<GreenhouseDomainIntent, string> = {
  BUY_INVENTORY: "نشا و نهال",
  RESERVE_CAPACITY: "سفارش تولید نشا",
  RENT_SPACE: "اجاره فضای گلخانه",
  CUSTOM: "ثبت درخواست",
};

export const GREENHOUSE_UNIT_LABELS: Record<string, string> = {
  TRAY: "سینی",
  PLANT: "نشا",
  POT: "گلدان",
  M2: "متر مربع",
  BAG: "کیسه",
  PACKET: "پاکت",
  SEED: "دانه",
  KG: "کیلو",
  SACK: "گونی",
};

export const GREENHOUSE_SUPPLY_MODE_LABELS: Record<GreenhouseSupplyMode, string> = {
  STOCK: "آماده تحویل",
  SEED_TO_SEEDLING: "تولید نشا برای تاریخ آینده",
};

export const GREENHOUSE_OFFER_STATUS_LABELS = {
  READY: "آماده تحویل",
  IN_PRODUCTION: "در حال تولید",
  ORDERABLE: "قابل سفارش",
  UNAVAILABLE: "ناموجود",
} as const;

export type GreenhouseOfferStatus = keyof typeof GREENHOUSE_OFFER_STATUS_LABELS;

export const GREENHOUSE_QUOTE_PRICE_UNIT_LABELS = {
  PER_SEEDLING: "هر نشا",
  PER_TRAY: "هر سینی",
  PER_ORDER: "کل سفارش",
} as const;

export const GREENHOUSE_QUOTE_PRICE_TYPE_LABELS = {
  FIXED: "مقطوع",
  NEGOTIABLE: "توافقی",
  INQUIRY: "استعلام قیمت",
} as const;

export const GREENHOUSE_QUOTE_PAYMENT_LABELS = {
  CASH: "نقد",
  CHECK: "چک",
  MIXED: "ترکیبی",
  STAGED: "مرحله‌ای",
  NEGOTIABLE: "توافقی",
} as const;

export function greenhouseIntentLabel(intent: string | null | undefined): string {
  if (!intent) return "خدمات گلخانه";
  return GREENHOUSE_INTENT_LABELS[intent as GreenhouseDomainIntent] ?? "خدمات گلخانه";
}

export function greenhouseUnitLabel(unit: string | null | undefined): string {
  if (!unit) return "";
  return GREENHOUSE_UNIT_LABELS[unit] ?? unit;
}

export function greenhouseSupplyModeLabel(mode: string | null | undefined): string {
  if (mode === "SEED_TO_SEEDLING") return GREENHOUSE_SUPPLY_MODE_LABELS.SEED_TO_SEEDLING;
  if (mode === "STOCK") return GREENHOUSE_SUPPLY_MODE_LABELS.STOCK;
  return "";
}

/** Map inventory/capacity row shape to farmer-facing offer status. */
export function resolveGreenhouseOfferStatus(input: {
  kind: "inventory" | "capacity";
  supplyMode?: string | null;
  listingStatus?: string | null;
  poolStatus?: string | null;
  visibility?: string | null;
  available?: number | null;
}): GreenhouseOfferStatus {
  if (input.visibility === "HIDDEN") return "UNAVAILABLE";
  if (input.kind === "inventory") {
    if (input.listingStatus === "DEPLETED" || input.listingStatus === "WITHDRAWN") {
      return "UNAVAILABLE";
    }
    if (input.supplyMode === "SEED_TO_SEEDLING") return "ORDERABLE";
    if ((input.available ?? 0) <= 0) return "UNAVAILABLE";
    return "READY";
  }
  if (input.poolStatus === "CLOSED") return "UNAVAILABLE";
  if ((input.available ?? 0) <= 0) return "UNAVAILABLE";
  return "ORDERABLE";
}

export function greenhouseOfferStatusLabel(status: GreenhouseOfferStatus): string {
  return GREENHOUSE_OFFER_STATUS_LABELS[status];
}

/** Human summary for a request specialty blob. */
export function greenhouseRequestIntentLabel(specialty: Record<string, unknown>): string {
  if (specialty.supplyMode === "SEED_TO_SEEDLING") return "تولید نشا از بذر";
  if (specialty.orderMode === "STOCK") return "نشای آماده";
  if (typeof specialty.intent === "string") return greenhouseIntentLabel(specialty.intent);
  return "خدمات گلخانه";
}

export function formatGreenhouseQty(
  quantity: number | null | undefined,
  unit: string | null | undefined,
): string {
  if (quantity == null || !Number.isFinite(quantity)) return "";
  const u = greenhouseUnitLabel(unit);
  return `${quantity.toLocaleString("fa-IR")}${u ? ` ${u}` : ""}`;
}

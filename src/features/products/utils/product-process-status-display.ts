import {
  computeProductHarvestingInfo,
  resolveEffectiveProcessStatus,
  type ProductListingDates,
} from "@/features/products/utils/product-listing-expiry";
import {
  getProcessStatusDisplayLabel,
  normalizeProcessStatus,
  type OwnerProductProcessStatus,
} from "@/features/products/utils/process-status";

export type ProductProcessStatusDisplay = {
  primaryText: string;
  isExpired: boolean;
  showOnCard: boolean;
  effectiveStatus: OwnerProductProcessStatus | null;
};

const STOCK_INQUIRY_LABEL = "استعلام موجودی";
const HARVEST_END_INQUIRY_LABEL = "پایان برداشت / استعلام موجودی";

const REMAINING_DAY_STATUSES = new Set([
  "PRE_SALE",
  "READY_TO_HARVEST",
  "HARVESTING",
  "HARVESTED",
]);

function remainingDaysSuffix(
  status: OwnerProductProcessStatus | null,
  days: number | null,
): string {
  if (!status || !REMAINING_DAY_STATUSES.has(status) || days == null || !Number.isFinite(days)) {
    return "";
  }
  if (days <= 0) return " · امروز";
  return ` · ${Math.ceil(days).toLocaleString("fa-IR")} روز`;
}

export function getProductProcessStatusDisplay(
  input: ProductListingDates,
): ProductProcessStatusDisplay {
  const effectiveStatus = resolveEffectiveProcessStatus(input);
  const info = computeProductHarvestingInfo(input);
  const isExpired = info.isHarvestingFinished;

  if (isExpired) {
    if (effectiveStatus === "HARVESTING") {
      return {
        primaryText: HARVEST_END_INQUIRY_LABEL,
        isExpired: true,
        showOnCard: true,
        effectiveStatus,
      };
    }

    if (effectiveStatus || normalizeProcessStatus(input.processStatus)) {
      return {
        primaryText: STOCK_INQUIRY_LABEL,
        isExpired: true,
        showOnCard: true,
        effectiveStatus,
      };
    }

    return {
      primaryText: "",
      isExpired: true,
      showOnCard: false,
      effectiveStatus: null,
    };
  }

  if (!effectiveStatus) {
    return {
      primaryText: "",
      isExpired: false,
      showOnCard: false,
      effectiveStatus: null,
    };
  }

  const label = getProcessStatusDisplayLabel(effectiveStatus) ?? "";

  return {
    primaryText: `${label}${remainingDaysSuffix(effectiveStatus, info.daysRemaining)}`,
    isExpired: false,
    showOnCard: Boolean(label),
    effectiveStatus,
  };
}

/** Card/detail label with Aval timing applied. */
export function getProductProcessStatusLabel(input: ProductListingDates): string | null {
  const display = getProductProcessStatusDisplay(input);
  return display.showOnCard ? display.primaryText : null;
}

export function productProcessStatusToneClass(input: ProductListingDates): string {
  const display = getProductProcessStatusDisplay(input);
  if (display.isExpired) return "text-gray-500";
  if (display.effectiveStatus === "HARVESTING") return "text-orange-600";
  if (display.effectiveStatus === "HARVESTED") return "text-emerald-600";
  if (display.effectiveStatus === "READY_TO_HARVEST") return "text-emerald-600";
  if (display.effectiveStatus === "PRE_SALE") return "text-amber-600";
  if (display.effectiveStatus === "BEFORE_HARVEST") return "text-emerald-700";
  return "text-gray-600";
}

export function productProcessStatusBadgeClass(input: ProductListingDates): string {
  const display = getProductProcessStatusDisplay(input);
  if (display.isExpired) return "bg-gray-100 text-gray-600";
  if (display.effectiveStatus === "HARVESTING") return "bg-green-50 text-[#009688]";
  if (display.effectiveStatus === "HARVESTED") return "bg-blue-50 text-blue-700";
  if (display.effectiveStatus === "READY_TO_HARVEST") return "bg-blue-50 text-blue-700";
  if (display.effectiveStatus === "PRE_SALE") return "bg-orange-50 text-orange-700";
  if (display.effectiveStatus === "BEFORE_HARVEST") return "bg-green-50 text-green-700";
  return "bg-gray-100 text-gray-600";
}

export function productProcessStatusBadgeTextClass(input: ProductListingDates): string {
  const display = getProductProcessStatusDisplay(input);
  if (display.isExpired) return "text-gray-600";
  if (display.effectiveStatus === "HARVESTING") return "text-[#009688]";
  if (display.effectiveStatus === "HARVESTED") return "text-blue-700";
  if (display.effectiveStatus === "READY_TO_HARVEST") return "text-blue-700";
  if (display.effectiveStatus === "PRE_SALE") return "text-orange-700";
  if (display.effectiveStatus === "BEFORE_HARVEST") return "text-green-700";
  return "text-gray-600";
}

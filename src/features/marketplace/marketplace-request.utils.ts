import type { MarketplaceRequest, MarketplaceRequestStatus } from "@/features/businesses/types";
import {
  MARKETPLACE_REQUEST_APPROVAL_LABELS,
  MARKETPLACE_REQUEST_STATUS_LABELS,
  MARKETPLACE_SUPPLY_FULFILLMENT_HINTS,
} from "@/features/businesses/utils/marketplace-labels.utils";

export type MarketplaceRequestStatusTone = "neutral" | "success" | "warning" | "danger" | "info";

export type SupplyFulfillmentPhase = "AWAITING" | "IN_PROGRESS" | "COMPLETED";

export const formatMarketplaceDate = (value?: string | null) => {
  if (!value) return null;
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return null;
  return date.toLocaleDateString("fa-IR", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
};

export const formatMarketplaceDateTime = (value?: string | null) => {
  if (!value) return null;
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return null;
  return date.toLocaleString("fa-IR", {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

export const isMarketplaceRequestExpired = (expiresAt?: string | null) => {
  if (!expiresAt) return false;
  const date = new Date(expiresAt);
  if (Number.isNaN(date.getTime())) return false;
  return date.getTime() < Date.now();
};

export const marketplaceRequestStatusClass = (status: MarketplaceRequestStatus) => {
  if (status === "OPEN") return "bg-amber-50 text-amber-700";
  if (status === "FULFILLED" || status === "ORDERED") return "bg-emerald-50 text-emerald-700";
  return "bg-slate-100 text-slate-600";
};

export const toQuantityNumber = (value?: string | number | null) => {
  const num = typeof value === "string" ? Number(value) : value;
  return Number.isFinite(num) ? Number(num) : 0;
};

export const formatMarketplaceQuantity = (
  value?: string | number | null,
  unitLabel?: string | null,
) => {
  const num = toQuantityNumber(value);
  const formatted = num.toLocaleString("fa-IR");
  return unitLabel ? `${formatted} ${unitLabel}` : formatted;
};

/**
 * Quantity-based fulfillment phase for RFPs (not price inquiries).
 * OPEN + no accepted qty → awaiting; OPEN + partial → in progress; ORDERED → completed.
 */
export const resolveSupplyFulfillmentPhase = (
  request: Pick<
    MarketplaceRequest,
    "status" | "quantity" | "acceptedQuantity" | "remainingQuantity"
  >,
): SupplyFulfillmentPhase | null => {
  if (request.status === "ORDERED" || request.status === "FULFILLED") {
    return "COMPLETED";
  }
  if (request.status !== "OPEN") return null;

  const total = toQuantityNumber(request.quantity);
  const accepted = toQuantityNumber(request.acceptedQuantity);
  const remaining = getSupplyRemainingQuantity(request);

  if (total > 0 && remaining <= 0) return "COMPLETED";
  if (accepted > 0 && remaining > 0) return "IN_PROGRESS";
  return "AWAITING";
};

export const SUPPLY_FULFILLMENT_PHASE_LABELS: Record<SupplyFulfillmentPhase, string> = {
  AWAITING: "در انتظار تأمین",
  IN_PROGRESS: "در حال تأمین",
  COMPLETED: "تکمیل‌شده",
};

export const supplyFulfillmentPhaseHint = (phase: SupplyFulfillmentPhase) =>
  MARKETPLACE_SUPPLY_FULFILLMENT_HINTS[phase];

/** Remaining open quantity with fallback from total − accepted. */
export const getSupplyRemainingQuantity = (
  request: Pick<
    MarketplaceRequest,
    "quantity" | "acceptedQuantity" | "remainingQuantity"
  >,
) => {
  if (request.remainingQuantity != null && request.remainingQuantity !== "") {
    return toQuantityNumber(request.remainingQuantity);
  }
  return Math.max(
    0,
    toQuantityNumber(request.quantity) - toQuantityNumber(request.acceptedQuantity),
  );
};

export const getSupplyAcceptedQuantity = (
  request: Pick<MarketplaceRequest, "acceptedQuantity" | "quantity" | "remainingQuantity">,
) => {
  if (request.acceptedQuantity != null && request.acceptedQuantity !== "") {
    return toQuantityNumber(request.acceptedQuantity);
  }
  const total = toQuantityNumber(request.quantity);
  if (total <= 0) return 0;
  return Math.max(0, total - getSupplyRemainingQuantity(request));
};

/** 0–100 progress of accepted / total for RFPs. */
export const getSupplyFulfillmentProgress = (
  request: Pick<
    MarketplaceRequest,
    "quantity" | "acceptedQuantity" | "remainingQuantity"
  >,
) => {
  const total = toQuantityNumber(request.quantity);
  if (total <= 0) return 0;
  const accepted = getSupplyAcceptedQuantity(request);
  return Math.min(100, Math.round((accepted / total) * 100));
};

export const canAcceptMarketplaceProposal = (args: {
  requestStatus?: string | null;
  approvalStatus?: string | null;
  remainingQuantity?: string | number | null;
  proposalStatus?: string | null;
  proposalQty?: string | number | null;
}) => {
  if (args.requestStatus !== "OPEN") return false;
  if (args.approvalStatus && args.approvalStatus !== "APPROVED") return false;
  if (args.proposalStatus !== "PENDING") return false;
  const remaining = toQuantityNumber(args.remainingQuantity);
  const quoteQty = toQuantityNumber(args.proposalQty);
  return remaining > 0 && quoteQty > 0 && quoteQty <= remaining;
};

/** Why accept is blocked for a pending proposal (owner-facing). */
export const marketplaceAcceptBlockedReason = (args: {
  requestStatus?: string | null;
  approvalStatus?: string | null;
  remainingQuantity?: string | number | null;
  proposalStatus?: string | null;
  proposalQty?: string | number | null;
  unitLabel?: string | null;
}): string | null => {
  if (args.proposalStatus !== "PENDING") return null;
  if (args.requestStatus !== "OPEN") return "این درخواست دیگر باز نیست.";
  if (args.approvalStatus && args.approvalStatus !== "APPROVED") {
    return "درخواست هنوز منتشر نشده است.";
  }
  const remaining = toQuantityNumber(args.remainingQuantity);
  const quoteQty = toQuantityNumber(args.proposalQty);
  if (remaining <= 0) return "مقدار مورد نیاز به‌طور کامل تأمین شده است.";
  if (quoteQty <= 0) return "مقدار پیشنهاد نامعتبر است.";
  if (quoteQty > remaining) {
    const remLabel = formatMarketplaceQuantity(remaining, args.unitLabel);
    return `مقدار این پیشنهاد از باقی‌مانده (${remLabel}) بیشتر است.`;
  }
  return null;
};

export const isPriceInquiryRequest = (request: {
  kind?: string | null;
  requestKind?: string | null;
}) => request.kind === "PRICE_INQUIRY" || request.requestKind === "PRICE_INQUIRY";

export const isPriceInquiryAnswered = (request: {
  kind?: string | null;
  requestKind?: string | null;
  status: string;
  proposals?: unknown[] | null;
  proposalsCount?: number | null;
}) =>
  isPriceInquiryRequest(request) &&
  (request.status === "CLOSED" ||
    (request.proposals?.length ?? 0) > 0 ||
    (request.proposalsCount ?? 0) > 0);

export const isMarketplaceRequestExpiredState = (
  request: Pick<MarketplaceRequest, "status" | "expiresAt" | "deadlineAt">,
) =>
  request.status === "EXPIRED" ||
  (request.status === "OPEN" && isMarketplaceRequestExpired(request.expiresAt ?? request.deadlineAt));

export const marketplaceRequestCardStatusLabel = (request: MarketplaceRequest) => {
  const expired = isMarketplaceRequestExpiredState(request);
  const isInquiry = isPriceInquiryRequest(request);
  const answered = isPriceInquiryAnswered(request);

  if (expired) return "منقضی";
  if (isInquiry) {
    if (answered) return "پاسخ‌داده‌شده";
    if (request.status === "CANCELLED") return "حذف‌شده";
    if (request.status === "OPEN") return "منتظر پاسخ";
  }
  if (
    request.status === "PENDING_ADMIN" ||
    request.approvalStatus === "PENDING"
  ) {
    return "در انتظار تأیید";
  }
  const fulfillment = resolveSupplyFulfillmentPhase(request);
  if (fulfillment) return SUPPLY_FULFILLMENT_PHASE_LABELS[fulfillment];
  return (
    MARKETPLACE_REQUEST_STATUS_LABELS[request.status] ??
    MARKETPLACE_REQUEST_APPROVAL_LABELS[request.approvalStatus ?? "PENDING"]
  );
};

export const marketplaceRequestCardStatusTone = (
  request: MarketplaceRequest,
): MarketplaceRequestStatusTone => {
  const expired = isMarketplaceRequestExpiredState(request);
  const isInquiry = isPriceInquiryRequest(request);
  const answered = isPriceInquiryAnswered(request);

  if (expired) return "danger";
  if (isInquiry) {
    if (answered || request.status === "CLOSED") return "success";
    if (request.status === "OPEN") return "warning";
    if (request.status === "CANCELLED") return "danger";
  }
  if (
    request.status === "PENDING_ADMIN" ||
    request.approvalStatus === "PENDING"
  ) {
    return "warning";
  }
  const fulfillment = resolveSupplyFulfillmentPhase(request);
  if (fulfillment === "AWAITING") return "warning";
  if (fulfillment === "IN_PROGRESS") return "info";
  if (fulfillment === "COMPLETED") return "success";
  if (request.status === "CANCELLED") return "danger";
  return "neutral";
};

export const getActiveRequestPromoLabel = (
  request: Pick<MarketplaceRequest, "promotionTier" | "pinUntil" | "quickUntil">,
) => {
  const now = Date.now();
  if (
    request.promotionTier === "PINNED" &&
    request.pinUntil &&
    new Date(request.pinUntil).getTime() > now
  ) {
    return "پین شده";
  }
  if (
    request.promotionTier === "QUICK" &&
    request.quickUntil &&
    new Date(request.quickUntil).getTime() > now
  ) {
    return "فوری";
  }
  return null;
};

export const filterIncomingSupplierRfpItems = <
  T extends {
    kind?: string | null;
    requestKind?: string | null;
    requesterUserId: number;
    status: string;
    expiresAt?: string | null;
    deadlineAt?: string | null;
    quantity?: string | number | null;
    acceptedQuantity?: string | number | null;
    remainingQuantity?: string | number | null;
  },
>(
  rows: T[],
  myUserId?: number | null,
) =>
  rows.filter((row) => {
    if (isPriceInquiryRequest(row)) return false;
    if (myUserId != null && row.requesterUserId === myUserId) return false;
    if (row.status !== "OPEN") return false;
    if (isMarketplaceRequestExpired(row.expiresAt ?? row.deadlineAt)) return false;
    const requested = toQuantityNumber(row.quantity);
    const remaining = getSupplyRemainingQuantity(row);
    if (requested > 0 && remaining <= 0) return false;
    return true;
  });


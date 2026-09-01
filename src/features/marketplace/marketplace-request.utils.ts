import type { MarketplaceRequest, MarketplaceRequestStatus } from "@/features/businesses/types";
import {
  MARKETPLACE_REQUEST_APPROVAL_LABELS,
  MARKETPLACE_REQUEST_STATUS_LABELS,
} from "@/features/businesses/utils/marketplace-labels.utils";

export type MarketplaceRequestStatusTone = "neutral" | "success" | "warning" | "danger" | "info";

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
  if (request.status === "ORDERED" || request.status === "FULFILLED") return "تکمیل شده";
  if (isInquiry) {
    if (answered) return "پاسخ‌داده‌شده";
    if (request.status === "CANCELLED") return "حذف‌شده";
    if (request.status === "OPEN") return "منتظر پاسخ";
  }
  if (request.status === "PENDING_ADMIN") return "در حال بررسی";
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
  if (request.status === "OPEN") return "success";
  if (request.status === "FULFILLED" || request.status === "ORDERED") return "info";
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
    const remaining = toQuantityNumber(row.remainingQuantity);
    if (requested > 0 && remaining <= 0) return false;
    return true;
  });


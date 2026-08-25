import type { MarketplaceRequestStatus } from "@/features/businesses/types";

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


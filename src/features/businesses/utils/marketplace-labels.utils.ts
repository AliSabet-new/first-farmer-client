import { formatCurrency } from "@/lib/format-currency";

import type {
  MarketplaceOrderStatus,
  MarketplaceProposalStatus,
  MarketplaceRequestStatus,
  MarketplaceRequestVisibility,
  PriceUnit,
  ProductOfferStatus,
  SupplierApplicationCategory,
  SupplierApplicationStatus,
} from "@/features/businesses/types";

export const SUPPLIER_APPLICATION_STATUS_LABELS: Record<SupplierApplicationStatus, string> = {
  PENDING: "در انتظار بررسی",
  APPROVED: "تأیید شده",
  REJECTED: "رد شده",
};

export const SUPPLIER_APPLICATION_CATEGORY_LABELS: Record<SupplierApplicationCategory, string> = {
  SUPPLIER: "تأمین‌کننده محصول",
  DRONE: "خدمات پهپاد",
  COMBINE: "خدمات کمباین",
};

export const MARKETPLACE_REQUEST_STATUS_LABELS: Record<MarketplaceRequestStatus, string> = {
  OPEN: "باز",
  CLOSED: "بسته",
  CANCELLED: "لغو شده",
  FULFILLED: "تکمیل شده",
};

export const MARKETPLACE_PROPOSAL_STATUS_LABELS: Record<MarketplaceProposalStatus, string> = {
  PENDING: "در انتظار",
  ACCEPTED: "پذیرفته شده",
  REJECTED: "رد شده",
  WITHDRAWN: "انصراف",
};

export const MARKETPLACE_VISIBILITY_LABELS: Record<MarketplaceRequestVisibility, string> = {
  OPEN_BID: "مناقصه عمومی",
  DIRECT: "مستقیم به تأمین‌کننده",
};

export const MARKETPLACE_ORDER_STATUS_LABELS: Record<MarketplaceOrderStatus, string> = {
  PENDING: "در انتظار تأیید تأمین‌کننده",
  CONFIRMED: "تأیید شده",
  COMPLETED: "تکمیل شده",
  CANCELLED: "لغو شده",
};

export const PRICE_UNIT_LABELS: Record<PriceUnit, string> = {
  TON: "تن",
  KG: "کیلوگرم",
  UNIT: "عدد",
  BOX: "جعبه",
  BUNCH: "دسته",
};

export const PRODUCT_OFFER_STATUS_LABELS: Record<ProductOfferStatus, string> = {
  ACTIVE: "فعال",
  INACTIVE: "غیرفعال",
};

export const formatPrice = (value?: string | number | null) => {
  if (value == null || value === "") return "—";
  const num = typeof value === "string" ? Number(value) : value;
  if (!Number.isFinite(num)) return String(value);
  return `${formatCurrency(num)} تومان`;
};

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

export const resolveBusinessServiceCategory = (
  business: {
    equipmentCapabilities?: Array<"DRONE" | "COMBINE"> | null;
    equipmentCount?: number | null;
    productCount?: number | null;
    productsCount?: number | null;
    equipmentOfferings?: Array<{ equipmentKind?: "DRONE" | "COMBINE" | string }> | null;
    applicationCategory?: SupplierApplicationCategory | null;
  },
): SupplierApplicationCategory => {
  if (business.applicationCategory) return business.applicationCategory;

  const caps = business.equipmentCapabilities ?? [];
  if (caps.includes("DRONE") && caps.includes("COMBINE")) return "DRONE";
  if (caps.includes("DRONE")) return "DRONE";
  if (caps.includes("COMBINE")) return "COMBINE";

  const productCount = business.productCount ?? business.productsCount ?? 0;
  if ((business.equipmentCount ?? 0) > 0 && productCount === 0) {
    const kinds = new Set(
      (business.equipmentOfferings ?? [])
        .map((item) => item.equipmentKind)
        .filter((kind): kind is "DRONE" | "COMBINE" => kind === "DRONE" || kind === "COMBINE"),
    );
    if (kinds.has("DRONE") && kinds.has("COMBINE")) return "DRONE";
    if (kinds.has("DRONE")) return "DRONE";
    if (kinds.has("COMBINE")) return "COMBINE";
  }

  return "SUPPLIER";
};

export const businessServiceCategoryLabel = (
  business: Parameters<typeof resolveBusinessServiceCategory>[0],
): string => {
  const caps = business.equipmentCapabilities ?? [];
  if (caps.includes("DRONE") && caps.includes("COMBINE")) return "پهپاد و کمباین";

  const kinds = new Set(
    (business.equipmentOfferings ?? [])
      .map((item) => item.equipmentKind)
      .filter((kind): kind is "DRONE" | "COMBINE" => kind === "DRONE" || kind === "COMBINE"),
  );
  if (kinds.has("DRONE") && kinds.has("COMBINE")) return "پهپاد و کمباین";

  return SUPPLIER_APPLICATION_CATEGORY_LABELS[resolveBusinessServiceCategory(business)];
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

import { formatCurrency } from "@/lib/format-currency";
import { asStringList } from "@/lib/as-string-list";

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
  CHANGES_REQUESTED: "نیاز به اصلاح",
};

export const SUPPLIER_APPLICATION_CATEGORY_LABELS: Record<SupplierApplicationCategory, string> = {
  SUPPLIER: "تأمین‌کننده محصول",
  DRONE: "خدمات پهپاد",
  COMBINE: "خدمات کمباین",
};

type BusinessCategorySource = {
  kind?: SupplierApplicationCategory | null;
  equipmentCapabilities?: Array<"DRONE" | "COMBINE"> | string | null;
  equipmentCount?: number | null;
  productCount?: number | null;
  productsCount?: number | null;
  equipmentOfferings?: Array<{ equipmentKind?: "DRONE" | "COMBINE" | string }> | null;
  applicationCategory?: SupplierApplicationCategory | null;
};

const collectEquipmentKinds = (business: BusinessCategorySource) => {
  const kinds = new Set<"DRONE" | "COMBINE">();
  for (const cap of asStringList(business.equipmentCapabilities)) {
    if (cap === "DRONE" || cap === "COMBINE") kinds.add(cap);
  }
  for (const offering of business.equipmentOfferings ?? []) {
    if (offering.equipmentKind === "DRONE" || offering.equipmentKind === "COMBINE") {
      kinds.add(offering.equipmentKind);
    }
  }
  return kinds;
};

/**
 * All application categories this business already occupies.
 * Prefer first-class `kind` when present.
 */
export const categoriesOccupiedByBusiness = (
  business: BusinessCategorySource,
): SupplierApplicationCategory[] => {
  const kind = business.kind ?? business.applicationCategory;
  if (kind === "SUPPLIER" || kind === "DRONE" || kind === "COMBINE") return [kind];

  const equipmentKinds = collectEquipmentKinds(business);
  if (equipmentKinds.size > 0) return [...equipmentKinds];

  return ["SUPPLIER"];
};

export const resolveBusinessServiceCategory = (
  business: BusinessCategorySource,
): SupplierApplicationCategory => {
  const occupied = categoriesOccupiedByBusiness(business);
  if (occupied.includes("DRONE") && occupied.includes("COMBINE")) return "DRONE";
  return occupied[0] ?? "SUPPLIER";
};

export const businessServiceCategoryLabel = (
  business: Parameters<typeof resolveBusinessServiceCategory>[0],
): string => {
  const caps = asStringList(business.equipmentCapabilities);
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

export const formatPrice = (
  value?: string | number | null,
  options?: { isNegotiable?: boolean | null },
) => {
  if (options?.isNegotiable) return "توافقی";
  if (value == null || value === "") return "—";
  const num = typeof value === "string" ? Number(value) : value;
  if (!Number.isFinite(num)) return String(value);
  // Negotiable products are stored as 0 — never show "۰ تومان"
  if (num <= 0) return "توافقی";
  return `${formatCurrency(num)} تومان`;
};

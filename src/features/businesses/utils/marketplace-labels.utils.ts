import { formatCurrency, formatDecimalAmount } from "@/lib/format-currency";
import { asStringList } from "@/lib/as-string-list";

import type {
  MarketplaceRequestDeliveryMode,
  MarketplaceRequestPricePreference,
  SupplyDeliveryKind,
  MarketplaceOrderStatus,
  MarketplaceProposalStatus,
  MarketplaceRequestStatus,
  MarketplaceRequestVisibility,
  PriceUnit,
  ProductOfferStatus,
  SupplierApplicationCategory,
  SupplierApplicationStatus,
} from "@/features/businesses/types";

export const SUPPLIER_APPLICATION_STATUS_LABELS: Record<
  SupplierApplicationStatus,
  string
> = {
  DRAFT: "پیش‌نویس",
  PENDING: "در انتظار بررسی",
  APPROVED: "تأیید شده",
  REJECTED: "رد شده",
  CHANGES_REQUESTED: "نیاز به اصلاح",
};

export const SUPPLIER_APPLICATION_CATEGORY_LABELS: Record<
  SupplierApplicationCategory,
  string
> = {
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
  equipmentOfferings?: Array<{
    equipmentKind?: "DRONE" | "COMBINE" | string;
  }> | null;
  applicationCategory?: SupplierApplicationCategory | null;
};

const collectEquipmentKinds = (business: BusinessCategorySource) => {
  const kinds = new Set<"DRONE" | "COMBINE">();
  for (const cap of asStringList(business.equipmentCapabilities)) {
    if (cap === "DRONE" || cap === "COMBINE") kinds.add(cap);
  }
  for (const offering of business.equipmentOfferings ?? []) {
    if (
      offering.equipmentKind === "DRONE" ||
      offering.equipmentKind === "COMBINE"
    ) {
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
  if (kind === "SUPPLIER" || kind === "DRONE" || kind === "COMBINE")
    return [kind];

  const equipmentKinds = collectEquipmentKinds(business);
  if (equipmentKinds.size > 0) return [...equipmentKinds];

  return ["SUPPLIER"];
};

export const resolveBusinessServiceCategory = (
  business: BusinessCategorySource,
): SupplierApplicationCategory => {
  const occupied = categoriesOccupiedByBusiness(business);
  if (occupied.includes("DRONE") && occupied.includes("COMBINE"))
    return "DRONE";
  return occupied[0] ?? "SUPPLIER";
};

export const businessServiceCategoryLabel = (
  business: Parameters<typeof resolveBusinessServiceCategory>[0],
): string => {
  const caps = asStringList(business.equipmentCapabilities);
  if (caps.includes("DRONE") && caps.includes("COMBINE"))
    return "پهپاد و کمباین";

  const kinds = new Set(
    (business.equipmentOfferings ?? [])
      .map((item) => item.equipmentKind)
      .filter(
        (kind): kind is "DRONE" | "COMBINE" =>
          kind === "DRONE" || kind === "COMBINE",
      ),
  );
  if (kinds.has("DRONE") && kinds.has("COMBINE")) return "پهپاد و کمباین";

  return SUPPLIER_APPLICATION_CATEGORY_LABELS[
    resolveBusinessServiceCategory(business)
  ];
};

export const MARKETPLACE_REQUEST_STATUS_LABELS: Record<
  MarketplaceRequestStatus,
  string
> = {
  PENDING_ADMIN: "در انتظار تأیید",
  OPEN: "در انتظار تأمین",
  ORDERED: "تکمیل‌شده",
  CLOSED: "بسته",
  CANCELLED: "لغو شده",
  EXPIRED: "منقضی شده",
  FULFILLED: "تکمیل‌شده",
};

/** Short help text for RFP fulfillment statuses (quantity-based). */
export const MARKETPLACE_SUPPLY_FULFILLMENT_HINTS = {
  AWAITING: "هنوز مقدار مورد نیاز تأمین نشده است.",
  IN_PROGRESS:
    "بخشی از مقدار تأمین شده و هنوز امکان پیشنهاد برای باقی‌مانده وجود دارد.",
  COMPLETED: "کل مقدار مورد نیاز تأمین شده است.",
} as const;

export const MARKETPLACE_REQUEST_APPROVAL_LABELS: Record<
  "PENDING" | "APPROVED" | "REJECTED",
  string
> = {
  PENDING: "در انتظار تأیید",
  APPROVED: "تأیید شده",
  REJECTED: "رد شده",
};

export const MARKETPLACE_PROPOSAL_STATUS_LABELS: Record<
  MarketplaceProposalStatus,
  string
> = {
  PENDING: "در انتظار تأیید خریدار",
  ACCEPTED: "تأییدشده توسط خریدار",
  REJECTED: "رد شده",
  WITHDRAWN: "انصراف",
};

export const MARKETPLACE_VISIBILITY_LABELS: Record<
  MarketplaceRequestVisibility,
  string
> = {
  OPEN_BID: "مناقصه عمومی",
  OPEN: "مناقصه عمومی",
  DIRECT: "مستقیم به تأمین‌کننده",
};

export const MARKETPLACE_DELIVERY_MODE_LABELS: Record<
  MarketplaceRequestDeliveryMode,
  string
> = {
  FLEXIBLE: "زمان تحویل منعطف",
  URGENT: "فوری",
  WITHIN_WEEK: "تا یک هفته",
  WITHIN_MONTH: "تا یک ماه",
  EXACT_DATE: "تاریخ مشخص",
};

export const SUPPLY_DELIVERY_KINDS = [
  "SELLER_DELIVERS",
  "BUYER_PICKUP",
  "FREIGHT",
  "TERMINAL",
  "WAREHOUSE",
  "COURIER",
  "NEGOTIABLE",
] as const satisfies readonly SupplyDeliveryKind[];

export const SUPPLY_DELIVERY_KIND_LABELS: Record<SupplyDeliveryKind, string> = {
  SELLER_DELIVERS: "تحویل در محل خریدار",
  BUYER_PICKUP: "بارگیری از محل تأمین‌کننده",
  FREIGHT: "ارسال با باربری",
  TERMINAL: "تحویل در پایانه / میدان",
  WAREHOUSE: "تحویل در انبار / کارخانه / سردخانه",
  COURIER: "پست / تیپاکس / پیک",
  NEGOTIABLE: "توافقی",
};

export const MARKETPLACE_PRICE_PREFERENCE_LABELS: Record<
  MarketplaceRequestPricePreference,
  string
> = {
  HAS_PRICE: "پیشنهاد قیمت دارم",
  NEGOTIABLE: "قیمت توافقی",
  AWAITING_SUPPLIER: "منتظر پیشنهاد تأمین‌کننده",
};

export const MARKETPLACE_ORDER_STATUS_LABELS: Record<
  MarketplaceOrderStatus,
  string
> = {
  PENDING: "در انتظار تأیید تأمین‌کننده",
  ACCEPTED: "پذیرفته‌شده",
  PENDING_PAYMENT: "در انتظار پرداخت",
  ACTIVE: "فعال",
  AWAITING_DELIVERY: "منتظر تحویل",
  INSPECTION_PENDING: "در حال کارشناسی",
  AWAITING_FINAL_PAYMENT: "منتظر پرداخت نهایی",
  PAYOUT_PENDING: "منتظر تسویه",
  COMPLETED: "تکمیل شده",
  CANCELLED: "لغو شده",
  DISPUTED: "اختلاف",
  PENALIZED: "جریمه",
  CONFIRMED: "تأیید شده",
};

export const SUPPLIER_LISTING_AVAILABILITY_STATUSES = [
  "READY",
  "INQUIRY",
  "LIMITED",
] as const;

export type SupplierListingAvailabilityStatus =
  (typeof SUPPLIER_LISTING_AVAILABILITY_STATUSES)[number];

export const SUPPLIER_LISTING_AVAILABILITY_LABELS: Record<
  SupplierListingAvailabilityStatus,
  string
> = {
  READY: "آماده تحویل",
  INQUIRY: "نیازمند استعلام",
  LIMITED: "موجودی محدود",
};

export const SUPPLIER_LISTING_AVAILABILITY_OPTIONS = [
  { value: "READY" as const, label: SUPPLIER_LISTING_AVAILABILITY_LABELS.READY },
  {
    value: "INQUIRY" as const,
    label: SUPPLIER_LISTING_AVAILABILITY_LABELS.INQUIRY,
  },
  {
    value: "LIMITED" as const,
    label: SUPPLIER_LISTING_AVAILABILITY_LABELS.LIMITED,
  },
];

export const resolveSupplierListingAvailability = (
  status?: string | null,
  opts?: { priceOnRequest?: boolean | null; hasBasePrice?: boolean | null },
): SupplierListingAvailabilityStatus => {
  if (status === "READY" || status === "INQUIRY" || status === "LIMITED") {
    return status;
  }
  if (opts?.priceOnRequest || opts?.hasBasePrice === false) return "INQUIRY";
  return "READY";
};

export const PRICE_UNIT_LABELS: Record<PriceUnit, string> = {
  TON: "تن",
  KG: "کیلوگرم",
  LITER: "لیتر",
  UNIT: "عدد",
  BOX: "جعبه",
  BUNCH: "دسته",
  BASKET: "سبد",
  CARTON: "کارتن",
  METER: "متر",
};

export const SUPPLIER_ROLE_LABELS: Record<string, string> = {
  FARMER: "کشاورز / تولیدکننده",
  TRADER: "تاجر",
  WHOLESALE: "عمده‌فروش",
  TRADING_COMPANY: "شرکت بازرگانی",
  DISTRIBUTOR: "تأمین‌کننده / توزیع‌کننده",
  BROKER: "واسط تجاری",
  EXPORTER: "صادرکننده",
  IMPORTER: "واردکننده",
  COLD_STORAGE: "سردخانه",
  SORTING: "سورتینگ و بسته‌بندی",
  MARKET_STALL: "میدان‌دار",
  PROCESSING_PLANT: "کارخانه فرآوری",
  AGRICULTURAL_COOPERATIVE: "تعاونی کشاورزی",
  LABORATORY: "آزمایشگاه",
  OTHER: "سایر",
  // legacy stored codes — use labelSupplierRole() instead of reading this map directly
  PACKHOUSE: "سورتینگ و بسته‌بندی",
};

export {
  labelSupplierRole,
  labelSupplierRoles,
  normalizeSupplierRole,
  normalizeSupplierRoles,
} from "@/features/suppliers/apply/supplier-apply.constants";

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

/** Compact capacity label for supplier catalog tiles, e.g. «۱۲ تن در ماه». */
export const formatSupplierCapacity = (
  amount?: string | number | null,
  unit?: string | null,
  period?: string | null,
) => {
  if (amount == null || amount === "" || !unit) return null;
  const num = typeof amount === "string" ? Number(amount) : amount;
  if (!Number.isFinite(num) || num <= 0) return null;

  const normalizedUnit = String(unit).toUpperCase() as PriceUnit;
  const unitLabel =
    PRICE_UNIT_LABELS[normalizedUnit] ??
    (unit === "TON" ? "تن" : unit === "KG" ? "کیلوگرم" : null);
  if (!unitLabel) return null;

  const normalizedPeriod = period ? String(period).toUpperCase() : null;
  const periodLabel =
    normalizedPeriod === "DAY"
      ? "روز"
      : normalizedPeriod === "WEEK"
        ? "هفته"
        : normalizedPeriod === "MONTH"
          ? "ماه"
          : normalizedPeriod === "YEAR"
            ? "سال"
            : null;

  const amountText = formatDecimalAmount(num, 3);
  return periodLabel
    ? `${amountText} ${unitLabel} در ${periodLabel}`
    : `${amountText} ${unitLabel}`;
};

/** Percent discount 1–100, or null when absent/invalid. */
export const resolveListingDiscountPercent = (
  discount?: string | number | null,
) => {
  if (discount == null || discount === "") return null;
  const num = typeof discount === "string" ? Number(discount) : discount;
  if (!Number.isFinite(num) || num <= 0) return null;
  return Math.min(100, Math.round(num));
};

/** Apply a percent discount to a positive base price. */
export const applyPercentDiscount = (
  basePrice: number,
  discountPercent: number,
) => Math.max(0, Math.round(basePrice * (1 - discountPercent / 100)));

const toPositivePrice = (value?: string | number | null) => {
  if (value == null || value === "") return null;
  const num = typeof value === "string" ? Number(value) : value;
  if (!Number.isFinite(num) || num <= 0) return null;
  return num;
};

/** Effective catalog price after optional percent discount. */
export const resolveSupplierEffectivePrice = (
  value?: string | number | null,
  discount?: string | number | null,
) => {
  const base = toPositivePrice(value);
  if (base == null) return null;
  const percent = resolveListingDiscountPercent(discount);
  if (percent == null) return base;
  return applyPercentDiscount(base, percent);
};

/** Starting price without unit, e.g. «قیمت از: ۱٬۲۵۰٬۰۰۰ تومان». */
export const formatSupplierBasePrice = (
  value?: string | number | null,
  _unit?: string | null,
  discount?: string | number | null,
) => {
  const effective = resolveSupplierEffectivePrice(value, discount);
  if (effective == null) return null;
  return `قیمت از: ${formatCurrency(effective)} تومان`;
};

/** Value portion for «قیمت از» rows, e.g. «۱٬۲۵۰٬۰۰۰ تومان». */
export const formatSupplierBasePriceValue = (
  value?: string | number | null,
  _unit?: string | null,
  discount?: string | number | null,
) => {
  const effective = resolveSupplierEffectivePrice(value, discount);
  if (effective == null) return null;
  return `${formatCurrency(effective)} تومان`;
};

/** Value portion for «حداقل سفارش» rows, e.g. «۵ تن». */
export const formatSupplierMinOrderValue = (
  value?: string | number | null,
  unit?: string | null,
) => {
  if (value == null || value === "") return null;
  const num = typeof value === "string" ? Number(value) : value;
  if (!Number.isFinite(num) || num <= 0) return null;

  const amountText = formatDecimalAmount(num, 3);
  if (!unit) return amountText;

  const normalizedUnit = String(unit).toUpperCase() as PriceUnit;
  const unitLabel = PRICE_UNIT_LABELS[normalizedUnit];
  return unitLabel ? `${amountText} ${unitLabel}` : amountText;
};

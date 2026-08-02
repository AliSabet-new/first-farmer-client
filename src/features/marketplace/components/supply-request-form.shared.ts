import type { UseFormReturn } from "react-hook-form";

import type {
  MarketplaceRequestDeliveryMode,
  MarketplaceRequestPricePreference,
  PriceUnit,
  SupplierRole,
} from "@/features/businesses/types";
import { PRICE_UNIT_LABELS } from "@/features/businesses/utils/marketplace-labels.utils";
import type { CreateMarketplaceRequestPayload } from "@/features/marketplace/api/use-marketplace.api";

export const PRODUCT_SUGGESTIONS = ["گوجه", "پیاز", "هندوانه", "سیب زمینی", "خیار", "سیب"] as const;
export const PRODUCT_TYPE_OPTIONS = ["صادراتی", "درجه یک", "درجه دو", "گلخانه‌ای", "ارگانیک"] as const;

export const QUANTITY_UNITS: Array<{ id: PriceUnit; label: string }> = [
  { id: "KG", label: PRICE_UNIT_LABELS.KG },
  { id: "TON", label: PRICE_UNIT_LABELS.TON },
  { id: "BOX", label: PRICE_UNIT_LABELS.BOX },
  { id: "BASKET", label: PRICE_UNIT_LABELS.BASKET },
  { id: "CARTON", label: PRICE_UNIT_LABELS.CARTON },
];

export const DELIVERY_OPTIONS: MarketplaceRequestDeliveryMode[] = [
  "URGENT",
  "WITHIN_WEEK",
  "WITHIN_MONTH",
  "EXACT_DATE",
];

export const PRICE_OPTIONS: MarketplaceRequestPricePreference[] = [
  "HAS_PRICE",
  "NEGOTIABLE",
  "AWAITING_SUPPLIER",
];

export const TARGET_ROLE_OPTIONS: SupplierRole[] = [
  "FARMER",
  "COLD_STORAGE",
  "MARKET_STALL",
  "WHOLESALE",
  "EXPORTER",
  "SORTING",
];

export const ACTIVE_DAY_PRESETS = [3, 7, 15, 30] as const;
export const CUSTOM_ACTIVE_DAYS_ID = "custom";
export const MAX_IMAGE_BYTES = 8 * 1024 * 1024;

export type SupplyRequestFormValues = {
  title: string;
  productType: string;
  quantity?: number;
  unit: PriceUnit;
  provinceId: number;
  cityId: number;
  deliveryMode: MarketplaceRequestDeliveryMode;
  deadlineAt: string;
  description: string;
  pricePreference: MarketplaceRequestPricePreference;
  budgetPrice?: number;
  targetSupplierRoles: SupplierRole[];
  activeDays?: number;
};

export const createSupplyRequestDefaultValues = (): SupplyRequestFormValues => ({
  title: "",
  productType: "",
  quantity: undefined,
  unit: "TON",
  provinceId: 0,
  cityId: 0,
  deliveryMode: "WITHIN_WEEK",
  deadlineAt: "",
  description: "",
  pricePreference: "AWAITING_SUPPLIER",
  budgetPrice: undefined,
  targetSupplierRoles: [],
  activeDays: undefined,
});

export const toUniqueOptions = (names: string[]) =>
  Array.from(new Set(names.map((name) => name.trim()).filter(Boolean))).map((name) => ({
    id: name,
    label: name,
  }));

type BuildPayloadInput = {
  values: SupplyRequestFormValues;
  customActiveDays: boolean;
  customActiveDaysInput: string;
  visibility: "OPEN_BID" | "DIRECT";
  targetBusinessId?: number;
  referenceImage?: File | null;
};

export type SupplyRequestValidationResult =
  | { ok: true; payload: CreateMarketplaceRequestPayload }
  | {
      ok: false;
      fieldErrors: Partial<
        Record<keyof SupplyRequestFormValues | "activeDays", string>
      >;
    };

export const buildSupplyRequestPayload = ({
  values,
  customActiveDays,
  customActiveDaysInput,
  visibility,
  targetBusinessId,
  referenceImage,
}: BuildPayloadInput): SupplyRequestValidationResult => {
  const fieldErrors: Partial<Record<keyof SupplyRequestFormValues | "activeDays", string>> =
    {};

  if (!values.provinceId || !values.cityId) {
    fieldErrors.cityId = "انتخاب شهر تحویل الزامی است";
  }

  const quantity = Number(values.quantity);
  if (!Number.isFinite(quantity) || quantity <= 0) {
    fieldErrors.quantity = "مقدار باید بیشتر از صفر باشد";
  }

  const budgetPrice =
    values.pricePreference === "HAS_PRICE" ? Number(values.budgetPrice) : undefined;
  if (
    values.pricePreference === "HAS_PRICE" &&
    (!Number.isFinite(budgetPrice) || (budgetPrice ?? 0) <= 0)
  ) {
    fieldErrors.budgetPrice = "ثبت قیمت پیشنهادی الزامی است";
  }

  let activeDays = values.activeDays;
  if (customActiveDays) {
    const days = Number(customActiveDaysInput);
    if (!Number.isInteger(days) || days < 1 || days > 90) {
      fieldErrors.activeDays = "مدت فعال بودن باید بین ۱ تا ۹۰ روز باشد";
    } else {
      activeDays = days;
    }
  } else if (activeDays == null || activeDays < 1 || activeDays > 90) {
    fieldErrors.activeDays = "انتخاب مدت فعال بودن درخواست الزامی است";
  }

  if (Object.keys(fieldErrors).length > 0) {
    return { ok: false, fieldErrors };
  }

  return {
    ok: true,
    payload: {
      title: values.title.trim(),
      productType: values.productType.trim() || undefined,
      description: values.description.trim(),
      quantity,
      unit: values.unit,
      provinceId: values.provinceId,
      cityId: values.cityId,
      visibility,
      targetBusinessId: visibility === "DIRECT" ? targetBusinessId : undefined,
      deliveryMode: values.deliveryMode,
      deadlineAt:
        values.deliveryMode === "EXACT_DATE" && values.deadlineAt
          ? new Date(values.deadlineAt).toISOString()
          : undefined,
      pricePreference: values.pricePreference,
      budgetPrice,
      targetSupplierRoles:
        visibility === "OPEN_BID" && values.targetSupplierRoles.length > 0
          ? values.targetSupplierRoles
          : undefined,
      activeDays,
      referenceImage,
    },
  };
};

export const canSubmitSupplyRequest = (
  form: UseFormReturn<SupplyRequestFormValues>,
  options: {
    customActiveDays: boolean;
    customActiveDaysInput: string;
    isPending?: boolean;
  },
) => {
  const title = form.watch("title") ?? "";
  const quantity = form.watch("quantity");
  const description = form.watch("description") ?? "";
  const provinceId = form.watch("provinceId");
  const cityId = form.watch("cityId");
  const deliveryMode = form.watch("deliveryMode");
  const deadlineAt = form.watch("deadlineAt") ?? "";
  const pricePreference = form.watch("pricePreference");
  const budgetPrice = form.watch("budgetPrice");
  const activeDays = form.watch("activeDays");

  return (
    title.trim().length >= 3 &&
    Number(quantity) > 0 &&
    Boolean(provinceId && cityId) &&
    description.trim().length >= 10 &&
    (deliveryMode !== "EXACT_DATE" || Boolean(deadlineAt)) &&
    (pricePreference !== "HAS_PRICE" || Number(budgetPrice) > 0) &&
    (options.customActiveDays
      ? Number.isInteger(Number(options.customActiveDaysInput)) &&
        Number(options.customActiveDaysInput) >= 1 &&
        Number(options.customActiveDaysInput) <= 90
      : activeDays != null && activeDays >= 1) &&
    !options.isPending
  );
};

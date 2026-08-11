import type { UseFormReturn } from "react-hook-form";

import type { PriceUnit } from "@/features/businesses/types";
import { PRICE_UNIT_LABELS } from "@/features/businesses/utils/marketplace-labels.utils";
import type { CreateMarketplaceRequestPayload } from "@/features/marketplace/api/use-marketplace.api";

export const QUANTITY_UNITS: Array<{ id: PriceUnit; label: string }> = [
  { id: "KG", label: PRICE_UNIT_LABELS.KG },
  { id: "TON", label: PRICE_UNIT_LABELS.TON },
  { id: "BOX", label: PRICE_UNIT_LABELS.BOX },
  { id: "BASKET", label: PRICE_UNIT_LABELS.BASKET },
  { id: "CARTON", label: PRICE_UNIT_LABELS.CARTON },
];

export const ACTIVE_DAY_PRESETS = [3, 7, 15, 30] as const;
export const CUSTOM_ACTIVE_DAYS_ID = "custom";
export const MAX_IMAGE_BYTES = 8 * 1024 * 1024;

export type SupplyRequestFormValues = {
  title: string;
  productType: string;
  quantity?: number;
  unit: PriceUnit;
  description: string;
  activeDays?: number;
};

export const createSupplyRequestDefaultValues = (): SupplyRequestFormValues => ({
  title: "",
  productType: "",
  quantity: undefined,
  unit: "TON",
  description: "",
  activeDays: undefined,
});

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

  const quantity = Number(values.quantity);
  if (!Number.isFinite(quantity) || quantity <= 0) {
    fieldErrors.quantity = "مقدار باید بیشتر از صفر باشد";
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
      visibility,
      targetBusinessId: visibility === "DIRECT" ? targetBusinessId : undefined,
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
  const activeDays = form.watch("activeDays");

  return (
    title.trim().length >= 3 &&
    Number(quantity) > 0 &&
    description.trim().length >= 10 &&
    (options.customActiveDays
      ? Number.isInteger(Number(options.customActiveDaysInput)) &&
        Number(options.customActiveDaysInput) >= 1 &&
        Number(options.customActiveDaysInput) <= 90
      : activeDays != null && activeDays >= 1) &&
    !options.isPending
  );
};

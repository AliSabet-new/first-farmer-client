import * as z from "zod";

import type { PriceUnit, SupplierCapacityPeriod } from "@/features/businesses/types";

const PRICE_UNITS = ["KG", "TON", "UNIT", "BOX", "BUNCH", "BASKET", "CARTON"] as const;
const CAPACITY_PERIODS = ["DAY", "WEEK", "MONTH", "YEAR"] as const;
const PRODUCT_STATUSES = ["ACTIVE", "INACTIVE"] as const;

const optionalPositive = z.preprocess((value) => {
  if (value === "" || value === null || value === undefined || Number.isNaN(value)) {
    return undefined;
  }
  return value;
}, z.coerce.number().positive("مقدار باید بیشتر از صفر باشد").optional());

const optionalNonNeg = z.preprocess((value) => {
  if (value === "" || value === null || value === undefined || Number.isNaN(value)) {
    return undefined;
  }
  return value;
}, z.coerce.number().nonnegative("مقدار نامعتبر است").optional());

export const createSupplierProductSchema = z
  .object({
    title: z
      .string({ error: "عنوان محصول الزامی است" })
      .trim()
      .min(2, "عنوان باید حداقل ۲ کاراکتر باشد")
      .max(255, "عنوان نباید بیشتر از ۲۵۵ کاراکتر باشد"),
    description: z.string().trim().max(5000, "توضیحات نباید بیشتر از ۵۰۰۰ کاراکتر باشد").optional(),
    categoryId: z
      .number({ error: "انتخاب دسته‌بندی الزامی است" })
      .int()
      .positive("انتخاب دسته‌بندی الزامی است"),
    catalogProductId: z.number().int().positive().optional(),
    priceUnit: z.enum(PRICE_UNITS).default("TON"),
    basePrice: optionalPositive,
    minOrderQty: optionalNonNeg,
    minOrderUnit: z.enum(PRICE_UNITS).default("TON"),
    capacityAmount: optionalPositive,
    capacityUnit: z.enum(PRICE_UNITS).optional(),
    capacityPeriod: z.enum(CAPACITY_PERIODS).optional(),
    capacityNotes: z.string().trim().max(2000).optional(),
    seasonalityNotes: z.string().trim().max(2000).optional(),
    packagingNotes: z.string().trim().max(2000).optional(),
    status: z.enum(PRODUCT_STATUSES).default("ACTIVE"),
  })
  .superRefine((data, ctx) => {
    if (data.capacityAmount != null && (!data.capacityUnit || !data.capacityPeriod)) {
      ctx.addIssue({
        code: "custom",
        path: ["capacityUnit"],
        message: "برای ظرفیت، واحد و دوره زمانی الزامی است",
      });
    }
  });

export type CreateSupplierProductFormValues = z.infer<typeof createSupplierProductSchema>;

export const CREATE_SUPPLIER_PRODUCT_STEPS = [
  { id: "media", label: "تصاویر" },
  { id: "details", label: "مشخصات" },
  { id: "capacity", label: "قیمت و ظرفیت" },
] as const;

export type CreateSupplierProductStepId =
  (typeof CREATE_SUPPLIER_PRODUCT_STEPS)[number]["id"];

export const CREATE_SUPPLIER_PRODUCT_STEP_FIELDS: Record<
  CreateSupplierProductStepId,
  (keyof CreateSupplierProductFormValues)[]
> = {
  media: [],
  details: ["title", "categoryId", "description"],
  capacity: [
    "priceUnit",
    "basePrice",
    "minOrderQty",
    "minOrderUnit",
    "capacityAmount",
    "capacityUnit",
    "capacityPeriod",
    "capacityNotes",
    "seasonalityNotes",
    "packagingNotes",
    "status",
  ],
};

export const SUPPLIER_PRODUCT_UNIT_OPTIONS: Array<{
  value: PriceUnit;
  label: string;
}> = [
  { value: "TON", label: "تن" },
  { value: "KG", label: "کیلوگرم" },
  { value: "UNIT", label: "عدد" },
  { value: "BOX", label: "جعبه" },
  { value: "BUNCH", label: "دسته" },
  { value: "BASKET", label: "سبد" },
  { value: "CARTON", label: "کارتن" },
];

export const SUPPLIER_PRODUCT_PERIOD_OPTIONS: Array<{
  value: SupplierCapacityPeriod;
  label: string;
}> = [
  { value: "DAY", label: "روز" },
  { value: "WEEK", label: "هفته" },
  { value: "MONTH", label: "ماه" },
  { value: "YEAR", label: "سال" },
];

export function isSupplierProductStepReady(
  stepId: CreateSupplierProductStepId,
  values: CreateSupplierProductFormValues,
  galleryCount: number,
): boolean {
  switch (stepId) {
    case "media":
      return galleryCount >= 1;
    case "details":
      return values.title.trim().length >= 2 && values.categoryId > 0;
    case "capacity": {
      if (values.capacityAmount != null) {
        return Boolean(values.capacityUnit && values.capacityPeriod);
      }
      return true;
    }
    default:
      return false;
  }
}

import * as z from "zod";

import type { CategoryDomain } from "@/features/ads/api/use-classified-categories.api";
import type { BusinessKind } from "@/features/businesses/business-kind";
import type { PriceUnit, SupplierCapacityPeriod } from "@/features/businesses/types";
import {
  INPUTS_ACTIVITY_CATEGORIES,
  type InputsActivityCategory,
} from "@/features/suppliers/apply/supplier-apply.constants";

const PRODUCT_PRICE_UNITS = ["KG", "TON", "UNIT", "BOX", "BUNCH", "BASKET", "CARTON"] as const;
export const INPUTS_PRICE_UNITS = ["KG", "LITER", "UNIT", "BOX", "CARTON"] as const;
const CAPACITY_PERIODS = ["DAY", "WEEK", "MONTH", "YEAR"] as const;
const PRODUCT_STATUSES = ["ACTIVE", "INACTIVE"] as const;
const ORIGIN_TYPES = ["DOMESTIC", "IMPORT"] as const;
const ITEM_CONDITIONS = ["NEW", "USED"] as const;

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

export const EMPTY_INPUTS_SPECS = {
  npk: "",
  type: "",
  crop: "",
  variety: "",
  seedClass: "",
  activeIngredient: "",
  formulation: "",
  usageNotes: "",
  systemType: "",
  spec: "",
  structureType: "",
  coverType: "",
  size: "",
  model: "",
  year: "",
  hours: "",
  partNumber: "",
  oemCompatible: "",
};

export type InputsListingSpecs = typeof EMPTY_INPUTS_SPECS;

export const INPUTS_SPEC_KEYS: Record<InputsActivityCategory, Array<keyof InputsListingSpecs>> = {
  CROP_PROTECTION: ["activeIngredient", "formulation", "usageNotes"],
  FERTILIZER: ["npk", "type"],
  SEED: ["crop", "variety", "seedClass"],
  SEEDLING: ["crop", "variety"],
  SUBSTRATE: ["type", "spec"],
  GROWTH_REGULATOR: ["type", "usageNotes"],
  SPECIALTY: ["type", "spec"],
};

/** Legacy categories — display only for existing listings */
export const LEGACY_INPUTS_SPEC_KEYS: Record<string, Array<keyof InputsListingSpecs>> = {
  IRRIGATION: ["systemType", "spec"],
  GREENHOUSE: ["structureType", "coverType", "size"],
  MACHINERY: ["model", "year", "hours"],
  TOOLS: ["spec"],
  SPARE_PARTS: ["partNumber", "oemCompatible"],
};

export const INPUTS_SPEC_FIELD_META: Record<
  keyof InputsListingSpecs,
  { label: string; placeholder: string; textarea?: boolean }
> = {
  npk: { label: "NPK / آنالیز", placeholder: "مثلاً ۲۰-۲۰-۲۰" },
  type: { label: "نوع کود", placeholder: "مثلاً اوره، کامل، آلی" },
  crop: { label: "محصول هدف", placeholder: "مثلاً گندم، گوجه‌فرنگی" },
  variety: { label: "رقم بذر", placeholder: "مثلاً رقم سیروان" },
  seedClass: { label: "طبقه بذر", placeholder: "مثلاً مادری، گواهی‌شده" },
  activeIngredient: { label: "ماده مؤثر", placeholder: "مثلاً گلایفوسیت" },
  formulation: { label: "فرمولاسیون", placeholder: "مثلاً EC، WP، SC" },
  usageNotes: {
    label: "نحوه مصرف",
    placeholder: "دوز و زمان مصرف — بدون ادعای مجوز",
    textarea: true,
  },
  systemType: { label: "نوع سیستم", placeholder: "مثلاً قطره‌ای، بارانی" },
  spec: { label: "مشخصات فنی", placeholder: "ابعاد، دبی، جنس..." },
  structureType: { label: "نوع سازه", placeholder: "مثلاً تونلی، اسپن" },
  coverType: { label: "پوشش", placeholder: "مثلاً پلاستیک UV، پلی‌کربنات" },
  size: { label: "ابعاد / دهانه", placeholder: "مثلاً ۸×۳۰ متر" },
  model: { label: "مدل", placeholder: "مدل دستگاه" },
  year: { label: "سال ساخت", placeholder: "مثلاً ۱۴۰۲" },
  hours: { label: "ساعت کارکرد", placeholder: "اختیاری" },
  partNumber: { label: "شماره قطعه", placeholder: "OEM یا کد قطعه" },
  oemCompatible: { label: "سازگاری", placeholder: "اصلی / طرح / سازگار با..." },
};

export const pickInputsSpecs = (
  activity: InputsActivityCategory | "" | undefined,
  specs: Partial<InputsListingSpecs> | null | undefined,
) => {
  if (!activity) return {};
  const keys = INPUTS_SPEC_KEYS[activity] ?? LEGACY_INPUTS_SPEC_KEYS[activity] ?? [];
  const out: Record<string, string> = {};
  for (const key of keys) {
    const value = specs?.[key]?.trim();
    if (value) out[key] = value;
  }
  return out;
};

const specsSchema = z.object({
  npk: z.string().optional(),
  type: z.string().optional(),
  crop: z.string().optional(),
  variety: z.string().optional(),
  seedClass: z.string().optional(),
  activeIngredient: z.string().optional(),
  formulation: z.string().optional(),
  usageNotes: z.string().optional(),
  systemType: z.string().optional(),
  spec: z.string().optional(),
  structureType: z.string().optional(),
  coverType: z.string().optional(),
  size: z.string().optional(),
  model: z.string().optional(),
  year: z.string().optional(),
  hours: z.string().optional(),
  partNumber: z.string().optional(),
  oemCompatible: z.string().optional(),
});

export const createSupplierProductSchema = (kind: BusinessKind) => {
  const allowedUnits = kind === "INPUTS" ? INPUTS_PRICE_UNITS : PRODUCT_PRICE_UNITS;
  const defaultUnit = kind === "INPUTS" ? "KG" : "KG";

  return z
    .object({
      title: z
        .string({ error: "عنوان الزامی است" })
        .trim()
        .min(3, "عنوان باید حداقل ۳ کاراکتر باشد")
        .max(255, "عنوان نباید بیشتر از ۲۵۵ کاراکتر باشد"),
      description: z.string().trim().max(5000, "توضیحات نباید بیشتر از ۵۰۰۰ کاراکتر باشد").optional(),
      categoryId: z.number().int().optional(),
      catalogProductId: z.number().int().positive().optional(),
      priceUnit: z.enum(allowedUnits).default(defaultUnit),
      basePrice: optionalPositive,
      minOrderQty: optionalNonNeg,
      minOrderUnit: z.enum(allowedUnits).default(defaultUnit),
      capacityAmount: optionalPositive,
      capacityUnit: z.enum(allowedUnits).optional(),
      capacityPeriod: z.enum(CAPACITY_PERIODS).optional(),
      capacityNotes: z.string().trim().max(2000).optional(),
      seasonalityNotes: z.string().trim().max(2000).optional(),
      packagingNotes: z.string().trim().max(2000).optional(),
      variety: z.string().trim().max(120).optional(),
      grade: z.string().trim().max(80).optional(),
      originRegion: z.string().trim().max(160).optional(),
      moistureNotes: z.string().trim().max(2000).optional(),
      activityCategory: z.enum(INPUTS_ACTIVITY_CATEGORIES).or(z.literal("")).optional(),
      brand: z.string().trim().max(120).optional(),
      originType: z.enum(ORIGIN_TYPES).or(z.literal("")).optional(),
      itemCondition: z.enum(ITEM_CONDITIONS).or(z.literal("")).optional(),
      packSize: z.string().trim().max(80).optional(),
      specs: specsSchema.default(EMPTY_INPUTS_SPECS),
      status: z.enum(PRODUCT_STATUSES).default("ACTIVE"),
    })
    .superRefine((data, ctx) => {
      if (kind === "PRODUCT" && !(data.categoryId && data.categoryId > 0)) {
        ctx.addIssue({
          code: "custom",
          path: ["categoryId"],
          message: "انتخاب دسته‌بندی الزامی است",
        });
      }
      if (kind === "INPUTS" && !data.activityCategory) {
        ctx.addIssue({
          code: "custom",
          path: ["activityCategory"],
          message: "انتخاب دسته نهاده الزامی است",
        });
      }
      if (data.capacityAmount != null && (!data.capacityUnit || !data.capacityPeriod)) {
        ctx.addIssue({
          code: "custom",
          path: ["capacityUnit"],
          message: "برای ظرفیت، واحد و دوره زمانی الزامی است",
        });
      }
    });
};

export type CreateSupplierProductFormValues = z.infer<
  ReturnType<typeof createSupplierProductSchema>
>;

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
  details: [
    "title",
    "categoryId",
    "description",
    "variety",
    "grade",
    "originRegion",
    "activityCategory",
    "brand",
    "originType",
    "itemCondition",
    "packSize",
  ],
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
    "moistureNotes",
    "status",
  ],
};

export const SUPPLIER_PRODUCT_UNIT_OPTIONS: Array<{
  value: (typeof PRODUCT_PRICE_UNITS)[number];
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

export const INPUTS_SUPPLIER_UNIT_OPTIONS: Array<{
  value: (typeof INPUTS_PRICE_UNITS)[number];
  label: string;
}> = [
  { value: "KG", label: "کیلوگرم" },
  { value: "LITER", label: "لیتر" },
  { value: "UNIT", label: "عدد" },
  { value: "BOX", label: "جعبه" },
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

export const INPUTS_ORIGIN_TYPE_OPTIONS = [
  { value: "DOMESTIC", label: "تولید داخل" },
  { value: "IMPORT", label: "وارداتی" },
] as const;

export const INPUTS_CONDITION_OPTIONS = [
  { value: "NEW", label: "نو" },
  { value: "USED", label: "کارکرده" },
] as const;

export const SUPPLIER_LISTING_COPY: Record<
  BusinessKind,
  {
    pageTitle: string;
    editTitle: string;
    titleLabel: string;
    titlePlaceholder: string;
    imagesTitle: string;
    imagesHint: string;
    videoTitle: string;
    mediaError: string;
    submit: string;
    descriptionPlaceholder: string;
    categoryDomain: CategoryDomain;
    defaultUnit: PriceUnit;
    showcaseLabel: string;
    seasonalityLabel: string;
    seasonalityPlaceholder: string;
    packagingPlaceholder: string;
    moistureLabel: string;
    moisturePlaceholder: string;
  }
> = {
  PRODUCT: {
    pageTitle: "افزودن محصول",
    editTitle: "ویرایش محصول",
    titleLabel: "عنوان محصول",
    titlePlaceholder: "مثلا: سیب‌زمینی سورت روسیه",
    imagesTitle: "تصاویر محصول",
    imagesHint: "حداقل ۱ تصویر — تصویر اول کاور است",
    videoTitle: "ویدیو محصول (اختیاری)",
    mediaError: "حداقل یک تصویر برای محصول الزامی است.",
    submit: "ثبت محصول",
    descriptionPlaceholder: "کیفیت، شرایط تامین، بسته‌بندی...",
    categoryDomain: "OWNER_PRODUCT",
    defaultUnit: "KG",
    showcaseLabel: "نمایش در ویترین محصول",
    seasonalityLabel: "فصل / پنجره برداشت",
    seasonalityPlaceholder: "مثلاً از مهر تا اسفند",
    packagingPlaceholder: "مثلاً کیسه ۵۰ کیلویی",
    moistureLabel: "رطوبت و دانه‌بندی",
    moisturePlaceholder: "مثلاً رطوبت ۱۲٪، دانه درشت و یکنواخت",
  },
  INPUTS: {
    pageTitle: "افزودن نهاده",
    editTitle: "ویرایش نهاده",
    titleLabel: "عنوان نهاده",
    titlePlaceholder: "مثلاً: کود اوره ۵۰ کیلویی",
    imagesTitle: "تصاویر نهاده",
    imagesHint: "حداقل ۱ تصویر — تصویر اول کاور است",
    videoTitle: "ویدیو نهاده (اختیاری)",
    mediaError: "حداقل یک تصویر برای نهاده الزامی است.",
    submit: "ثبت نهاده",
    descriptionPlaceholder: "برند، ترکیب، نحوه مصرف، موجودی انبار...",
    categoryDomain: "CLASSIFIED",
    defaultUnit: "KG",
    showcaseLabel: "نمایش در ویترین نهاده",
    seasonalityLabel: "زمان تأمین",
    seasonalityPlaceholder: "",
    packagingPlaceholder: "",
    moistureLabel: "",
    moisturePlaceholder: "",
  },
};

export function isSupplierProductStepReady(
  stepId: CreateSupplierProductStepId,
  values: CreateSupplierProductFormValues,
  galleryCount: number,
  kind: BusinessKind,
): boolean {
  switch (stepId) {
    case "media":
      return galleryCount >= 1;
    case "details":
      if (values.title.trim().length < 3) return false;
      if (kind === "PRODUCT") return (values.categoryId ?? 0) > 0;
      return Boolean(values.activityCategory);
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

import * as z from "zod";

import type { CategoryDomain } from "@/features/ads/api/use-classified-categories.api";
import type { BusinessKind } from "@/features/businesses/business-kind";
import type {
  PriceUnit,
  SupplierCapacityPeriod,
} from "@/features/businesses/types";
import {
  EQUIPMENT_ACTIVITY_CATEGORIES,
  type EquipmentActivityCategory,
  INPUTS_ACTIVITY_CATEGORIES,
  type InputsActivityCategory,
} from "@/features/suppliers/apply/supplier-apply.constants";

const PRODUCT_PRICE_UNITS = [
  "KG",
  "TON",
  "UNIT",
  "BOX",
  "BUNCH",
  "BASKET",
  "CARTON",
] as const;
export const INPUTS_PRICE_UNITS = [
  "KG",
  "LITER",
  "UNIT",
  "BOX",
  "CARTON",
] as const;
export const EQUIPMENT_PRICE_UNITS = [
  "UNIT",
  "METER",
  "KG",
  "TON",
  "BOX",
  "CARTON",
] as const;
const CAPACITY_PERIODS = ["DAY", "WEEK", "MONTH", "YEAR"] as const;
const PRODUCT_STATUSES = ["ACTIVE", "INACTIVE"] as const;
const AVAILABILITY_STATUSES = ["READY", "INQUIRY", "LIMITED"] as const;
const ORIGIN_TYPES = ["DOMESTIC", "IMPORT"] as const;
const ITEM_CONDITIONS = ["NEW", "USED"] as const;
const EQUIPMENT_ITEM_CONDITIONS = ["NEW"] as const;

const optionalPositive = z.preprocess((value) => {
  if (
    value === "" ||
    value === null ||
    value === undefined ||
    Number.isNaN(value)
  ) {
    return undefined;
  }
  return value;
}, z.coerce.number().positive("مقدار باید بیشتر از صفر باشد").optional());

const optionalNonNeg = z.preprocess((value) => {
  if (
    value === "" ||
    value === null ||
    value === undefined ||
    Number.isNaN(value)
  ) {
    return undefined;
  }
  return value;
}, z.coerce.number().nonnegative("مقدار نامعتبر است").optional());

const optionalDiscount = z.preprocess((value) => {
  if (
    value === "" ||
    value === null ||
    value === undefined ||
    Number.isNaN(value)
  ) {
    return undefined;
  }
  return value;
}, z.coerce
  .number()
  .min(0, "تخفیف نمی‌تواند منفی باشد")
  .max(100, "تخفیف نمی‌تواند بیشتر از ۱۰۰٪ باشد")
  .optional());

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

export const INPUTS_SPEC_KEYS: Record<
  InputsActivityCategory,
  Array<keyof InputsListingSpecs>
> = {
  CROP_PROTECTION: ["activeIngredient", "formulation", "usageNotes"],
  FERTILIZER: ["npk", "type"],
  SEED: ["crop", "variety", "seedClass"],
  SEEDLING: ["crop", "variety"],
  SUBSTRATE: ["type", "spec"],
  GROWTH_REGULATOR: ["type", "usageNotes"],
  SPECIALTY: ["type", "spec"],
};

/** Legacy categories — display only for existing listings */
export const LEGACY_INPUTS_SPEC_KEYS: Record<
  string,
  Array<keyof InputsListingSpecs>
> = {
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
  const keys =
    INPUTS_SPEC_KEYS[activity] ?? LEGACY_INPUTS_SPEC_KEYS[activity] ?? [];
  const out: Record<string, string> = {};
  for (const key of keys) {
    const value = specs?.[key]?.trim();
    if (value) out[key] = value;
  }
  return out;
};

export const EMPTY_EQUIPMENT_SPECS = {
  diameterMm: "",
  pressureClass: "",
  material: "",
  lengthM: "",
  flowRate: "",
  headM: "",
  powerHp: "",
  phase: "",
  type: "",
  size: "",
  connectionType: "",
  emitterType: "",
  flowLph: "",
  spacing: "",
  lineDiameter: "",
  controlType: "",
  zones: "",
  automationLevel: "",
  model: "",
  horsepower: "",
  driveType: "",
  year: "",
  implementType: "",
  workingWidth: "",
  compatibility: "",
  spec: "",
  tankCapacity: "",
  boomWidth: "",
  nozzleType: "",
  powerSource: "",
  cropType: "",
  capacity: "",
  lineType: "",
  powerRequirement: "",
  structureType: "",
  spanWidth: "",
  bayLength: "",
  coverType: "",
  equipmentType: "",
  shadePercent: "",
  widthM: "",
  uvRating: "",
  toolType: "",
  partNumber: "",
  oemCompatible: "",
  modelFit: "",
  plyRating: "",
  treadType: "",
  loadIndex: "",
  capacityTon: "",
  diameterM: "",
  heightM: "",
  thicknessMicron: "",
  color: "",
};

export type EquipmentListingSpecs = typeof EMPTY_EQUIPMENT_SPECS;

export const EQUIPMENT_SPEC_KEYS: Record<
  EquipmentActivityCategory,
  Array<keyof EquipmentListingSpecs>
> = {
  PLASTIC_PIPES: ["diameterMm", "pressureClass", "material", "lengthM"],
  IRRIGATION_PUMPS: ["flowRate", "headM", "powerHp", "phase"],
  VALVES_FITTINGS: ["type", "size", "material", "connectionType"],
  DRIP_SPRINKLER: ["emitterType", "flowLph", "spacing", "lineDiameter"],
  IRRIGATION_CONTROL: ["controlType", "zones", "automationLevel"],
  TRACTOR: ["model", "horsepower", "driveType", "year"],
  TRACTOR_IMPLEMENTS: ["implementType", "workingWidth", "compatibility", "spec"],
  SPRAYER: ["tankCapacity", "boomWidth", "nozzleType", "powerSource"],
  HARVESTER: ["model", "cropType", "capacity", "year"],
  PROCESSING_LINE: ["lineType", "capacity", "powerRequirement"],
  GREENHOUSE_STRUCTURE: ["structureType", "spanWidth", "bayLength", "coverType"],
  GREENHOUSE_EQUIPMENT: ["equipmentType", "capacity", "spec"],
  NET_SHADE: ["shadePercent", "widthM", "material", "uvRating"],
  GREENHOUSE_NYLON: ["thicknessMicron", "widthM", "lengthM", "material", "uvRating"],
  COVERING_FILM: ["thicknessMicron", "widthM", "lengthM", "material", "uvRating"],
  MULCH_FILM: ["thicknessMicron", "widthM", "lengthM", "material", "color"],
  HAND_TOOLS: ["toolType", "material", "spec"],
  SPARE_PARTS: ["partNumber", "oemCompatible", "modelFit"],
  TIRES_TRACKS: ["size", "plyRating", "treadType", "loadIndex"],
  STORAGE_SILO: ["capacityTon", "material", "diameterM", "heightM"],
  SPECIALTY: ["type", "spec"],
};

export const EQUIPMENT_SPEC_FIELD_META: Record<
  keyof EquipmentListingSpecs,
  { label: string; placeholder: string; textarea?: boolean }
> = {
  diameterMm: { label: "قطر (میلی‌متر)", placeholder: "مثلاً ۱۱۰" },
  pressureClass: { label: "کلاس فشار", placeholder: "مثلاً ۱۰ بار" },
  material: { label: "جنس", placeholder: "مثلاً PE، PVC" },
  lengthM: { label: "طول (متر)", placeholder: "مثلاً ۶" },
  flowRate: { label: "دبی", placeholder: "مثلاً ۵۰ متر مکعب/ساعت" },
  headM: { label: "هد (متر)", placeholder: "مثلاً ۳۲" },
  powerHp: { label: "قدرت (اسب)", placeholder: "مثلاً ۵" },
  phase: { label: "فاز", placeholder: "تک‌فاز / سه‌فاز" },
  type: { label: "نوع", placeholder: "نوع محصول" },
  size: { label: "سایز", placeholder: "سایز یا ابعاد" },
  connectionType: { label: "نوع اتصال", placeholder: "رزوه، فلنج..." },
  emitterType: { label: "نوع قطره‌چkan", placeholder: "قطره‌ای، میکرو..." },
  flowLph: { label: "دبی (لیتر/ساعت)", placeholder: "مثلاً ۴" },
  spacing: { label: "فاصله", placeholder: "فاصله قطره‌چkan یا خط" },
  lineDiameter: { label: "قطر لوله", placeholder: "مثلاً ۱۶ میلی‌متر" },
  controlType: { label: "نوع کنترل", placeholder: "دستی، اتومات..." },
  zones: { label: "تعداد زون", placeholder: "مثلاً ۴" },
  automationLevel: { label: "سطح اتوماسیون", placeholder: "ساده / پیشرفته" },
  model: { label: "مدل", placeholder: "مدل دستگاه" },
  horsepower: { label: "قدرت (اسب)", placeholder: "مثلاً ۹۰" },
  driveType: { label: "نوع محرک", placeholder: "۲WD / ۴WD" },
  year: { label: "سال ساخت", placeholder: "مثلاً ۱۴۰۲" },
  implementType: { label: "نوع ادوات", placeholder: "گاوت، دیس..." },
  workingWidth: { label: "عرض کار", placeholder: "مثلاً ۳ متر" },
  compatibility: { label: "سازگاری", placeholder: "با چه تراکتوری" },
  spec: { label: "مشخصات فنی", placeholder: "جزئیات فنی", textarea: true },
  tankCapacity: { label: "حجم مخزن", placeholder: "مثلاً ۶۰۰ لیتر" },
  boomWidth: { label: "عرض بوم", placeholder: "مثلاً ۱۸ متر" },
  nozzleType: { label: "نوع نازل", placeholder: "هوایی، هیدرولیک..." },
  powerSource: { label: "منبع نیرو", placeholder: "PTO، موتور..." },
  cropType: { label: "محصول هدف", placeholder: "گندم، برنج..." },
  capacity: { label: "ظرفیت", placeholder: "ظرفیت عملیاتی" },
  lineType: { label: "نوع خط", placeholder: "فرآوری، بسته‌بندی..." },
  powerRequirement: { label: "توان مورد نیاز", placeholder: "مثلاً ۱۵ کیلووات" },
  structureType: { label: "نوع سازه", placeholder: "تونلی، اسپن..." },
  spanWidth: { label: "دهانه", placeholder: "مثلاً ۸ متر" },
  bayLength: { label: "طول دهانه", placeholder: "مثلاً ۳۰ متر" },
  coverType: { label: "پوشش", placeholder: "پلاستیک UV، پلی‌کربنات" },
  equipmentType: { label: "نوع تجهیز", placeholder: "فن، کویل..." },
  shadePercent: { label: "درصد سایه", placeholder: "مثلاً ۵۰٪" },
  widthM: { label: "عرض (متر)", placeholder: "مثلاً ۴" },
  uvRating: { label: "UV", placeholder: "مثلاً UV5" },
  toolType: { label: "نوع ابزار", placeholder: "بیل، داس..." },
  partNumber: { label: "شماره قطعه", placeholder: "OEM یا کد" },
  oemCompatible: { label: "سازگاری", placeholder: "اصلی / طرح" },
  modelFit: { label: "مدل سازگار", placeholder: "با چه مدلی" },
  plyRating: { label: "پلای", placeholder: "مثلاً ۱۲" },
  treadType: { label: "آج", placeholder: "R1، R4..." },
  loadIndex: { label: "شاخص بار", placeholder: "مثلاً ۱۲۴" },
  capacityTon: { label: "ظرفیت (تن)", placeholder: "مثلاً ۵۰" },
  diameterM: { label: "قطر (متر)", placeholder: "مثلاً ۴" },
  heightM: { label: "ارتفاع (متر)", placeholder: "مثلاً ۱۲" },
  thicknessMicron: { label: "ضخامت (میکرون)", placeholder: "مثلاً ۲۰۰" },
  color: { label: "رنگ", placeholder: "مثلاً مشکی، شفاف، سفید" },
};

export const pickEquipmentSpecs = (
  activity: EquipmentActivityCategory | "" | undefined,
  specs: Partial<EquipmentListingSpecs> | null | undefined,
) => {
  if (!activity) return {};
  const keys = EQUIPMENT_SPEC_KEYS[activity] ?? [];
  const out: Record<string, string> = {};
  for (const key of keys) {
    const value = specs?.[key]?.trim();
    if (value) out[key] = value;
  }
  return out;
};

const equipmentSpecsSchema = z.object(
  Object.fromEntries(
    (Object.keys(EMPTY_EQUIPMENT_SPECS) as Array<keyof EquipmentListingSpecs>).map(
      (key) => [key, z.string().optional()],
    ),
  ) as Record<keyof EquipmentListingSpecs, z.ZodOptional<z.ZodString>>,
);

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
  const allowedUnits =
    kind === "INPUTS"
      ? INPUTS_PRICE_UNITS
      : kind === "EQUIPMENT"
        ? EQUIPMENT_PRICE_UNITS
        : PRODUCT_PRICE_UNITS;
  const defaultUnit =
    kind === "INPUTS" ? "KG" : kind === "EQUIPMENT" ? "UNIT" : "TON";
  const activityCategorySchema =
    kind === "EQUIPMENT"
      ? z.enum(EQUIPMENT_ACTIVITY_CATEGORIES).or(z.literal("")).optional()
      : z.enum(INPUTS_ACTIVITY_CATEGORIES).or(z.literal("")).optional();
  const itemConditionSchema =
    kind === "EQUIPMENT"
      ? z.enum(EQUIPMENT_ITEM_CONDITIONS).or(z.literal("")).optional()
      : z.enum(ITEM_CONDITIONS).or(z.literal("")).optional();
  const specsWithDefault =
    kind === "EQUIPMENT"
      ? equipmentSpecsSchema.default(EMPTY_EQUIPMENT_SPECS)
      : specsSchema.default(EMPTY_INPUTS_SPECS);

  return z
    .object({
      title: z
        .string({ error: "عنوان الزامی است" })
        .trim()
        .min(3, "عنوان باید حداقل ۳ کاراکتر باشد")
        .max(255, "عنوان نباید بیشتر از ۲۵۵ کاراکتر باشد"),
      description: z
        .string()
        .trim()
        .max(5000, "توضیحات نباید بیشتر از ۵۰۰۰ کاراکتر باشد")
        .optional(),
      categoryId: z.number().int().optional(),
      catalogProductId: z.number().int().positive().optional(),
      priceUnit: z.enum(allowedUnits).default(defaultUnit),
      basePrice: optionalPositive,
      discount: optionalDiscount,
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
      activityCategory: activityCategorySchema,
      brand: z.string().trim().max(120).optional(),
      originType: z.enum(ORIGIN_TYPES).or(z.literal("")).optional(),
      originCountry: z.string().trim().max(120).optional(),
      itemCondition: itemConditionSchema,
      packSize: z.string().trim().max(80).optional(),
      specs: specsWithDefault,
      availabilityStatus: z.enum(AVAILABILITY_STATUSES).default("READY"),
      status: z.enum(PRODUCT_STATUSES).default("ACTIVE"),
      buyUrl: z.string().trim().max(512).optional(),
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
      if (kind === "EQUIPMENT" && !data.activityCategory) {
        ctx.addIssue({
          code: "custom",
          path: ["activityCategory"],
          message: "انتخاب دسته تجهیزات الزامی است",
        });
      }
      if (
        (kind === "PRODUCT" || kind === "INPUTS") &&
        (data.buyUrl == null || data.buyUrl.trim() === "") &&
        (data.minOrderQty == null ||
          !Number.isFinite(data.minOrderQty) ||
          data.minOrderQty <= 0)
      ) {
        ctx.addIssue({
          code: "custom",
          path: ["minOrderQty"],
          message: "حداقل سفارش الزامی است",
        });
      }
      if (
        data.capacityAmount != null &&
        (!data.capacityUnit || !data.capacityPeriod)
      ) {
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
    "originCountry",
    "itemCondition",
    "packSize",
  ],
  capacity: [
    "priceUnit",
    "basePrice",
    "discount",
    "availabilityStatus",
    "minOrderQty",
    "minOrderUnit",
    "capacityAmount",
    "capacityUnit",
    "capacityPeriod",
    "capacityNotes",
    "buyUrl",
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

export const EQUIPMENT_SUPPLIER_UNIT_OPTIONS: Array<{
  value: (typeof EQUIPMENT_PRICE_UNITS)[number];
  label: string;
}> = [
  { value: "UNIT", label: "عدد" },
  { value: "METER", label: "متر" },
  { value: "KG", label: "کیلوگرم" },
  { value: "TON", label: "تن" },
  { value: "BOX", label: "جعبه" },
  { value: "CARTON", label: "کارتن" },
];

/** Pipe, tape, film, and shade products are sold by the meter. */
export const EQUIPMENT_METER_ACTIVITY_CATEGORIES = new Set<EquipmentActivityCategory>([
  "PLASTIC_PIPES",
  "DRIP_SPRINKLER",
  "NET_SHADE",
  "GREENHOUSE_NYLON",
  "COVERING_FILM",
  "MULCH_FILM",
]);

export const defaultEquipmentUnitForCategory = (
  activityCategory?: string | null,
): PriceUnit =>
  activityCategory &&
  EQUIPMENT_METER_ACTIVITY_CATEGORIES.has(
    activityCategory as EquipmentActivityCategory,
  )
    ? "METER"
    : "UNIT";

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
    defaultUnit: "TON",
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
  EQUIPMENT: {
    pageTitle: "افزودن تجهیزات",
    editTitle: "ویرایش تجهیزات",
    titleLabel: "عنوان تجهیزات",
    titlePlaceholder: "مثلاً: پمپ ۵ اینچ ۱۰ اسب",
    imagesTitle: "تصاویر تجهیزات",
    imagesHint: "حداقل ۱ تصویر — تصویر اول کاور است",
    videoTitle: "ویدیو تجهیزات (اختیاری)",
    mediaError: "حداقل یک تصویر برای تجهیزات الزامی است.",
    submit: "ثبت تجهیزات",
    descriptionPlaceholder: "مدل، برند، مشخصات فنی، گارانتی، شرایط تحویل...",
    categoryDomain: "CLASSIFIED",
    defaultUnit: "UNIT",
    showcaseLabel: "نمایش در ویترین تجهیزات",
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
  buyLink = false,
  priceOnRequest = false,
): boolean {
  switch (stepId) {
    case "media":
      return galleryCount >= 1;
    case "details":
      if (values.title.trim().length < 3) return false;
      if (kind === "PRODUCT") return (values.categoryId ?? 0) > 0;
      return Boolean(values.activityCategory);
    case "capacity": {
      if (buyLink && !values.buyUrl?.trim().startsWith("https://")) return false;
      if (
        !priceOnRequest &&
        (values.basePrice == null ||
          !Number.isFinite(values.basePrice) ||
          values.basePrice <= 0)
      ) {
        return false;
      }
      if (
        !buyLink &&
        (kind === "PRODUCT" || kind === "INPUTS") &&
        (values.minOrderQty == null ||
          !Number.isFinite(values.minOrderQty) ||
          values.minOrderQty <= 0)
      ) {
        return false;
      }
      if (values.capacityAmount != null) {
        return Boolean(values.capacityUnit && values.capacityPeriod);
      }
      return true;
    }
    default:
      return false;
  }
}

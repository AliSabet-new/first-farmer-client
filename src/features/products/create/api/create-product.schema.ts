import * as z from "zod";

import {
  isHarvestDateRequiredForProcessStatus,
  isMapRequiredForProcessStatus,
  OWNER_PRODUCT_PROCESS_STATUSES,
} from "@/features/products/utils/process-status";

const normalizeIranPhone = (raw: string) => {
  let cleaned = raw.replace(/\s+/g, "");
  if (cleaned.startsWith("+98")) cleaned = cleaned.slice(3);
  if (!cleaned.startsWith("0")) cleaned = `0${cleaned}`;
  return cleaned;
};

const optionalNumber = (schema: z.ZodType<number>) =>
  z
    .union([z.literal(""), z.null(), z.undefined(), z.nan(), schema])
    .transform((value) => {
      if (value === "" || value === null || value === undefined || Number.isNaN(value)) {
        return undefined;
      }
      return value;
    });

export const createProductSchema = z
  .object({
    title: z
      .string({ error: "عنوان محصول الزامی است" })
      .trim()
      .min(3, "عنوان باید حداقل ۳ کاراکتر باشد")
      .max(255, "عنوان نباید بیشتر از ۲۵۵ کاراکتر باشد"),
    description: z
      .string({ error: "توضیحات الزامی است" })
      .trim()
      .min(10, "توضیحات باید حداقل ۱۰ کاراکتر باشد")
      .max(5000, "توضیحات نباید بیشتر از ۵۰۰۰ کاراکتر باشد"),
    phone: z
      .string({ error: "شماره تماس الزامی است" })
      .trim()
      .min(1, "شماره تماس الزامی است")
      .transform(normalizeIranPhone)
      .pipe(
        z
          .string()
          .regex(/^0\d{10,12}$/, "فرمت شماره تلفن معتبر نیست")
          .min(11, "شماره تلفن باید حداقل ۱۱ رقم باشد")
          .max(13, "شماره تلفن نباید بیشتر از ۱۳ رقم باشد"),
      ),
    categoryId: z
      .number({ error: "انتخاب دسته‌بندی الزامی است" })
      .int()
      .positive("انتخاب دسته‌بندی الزامی است"),
    provinceId: z
      .number({ error: "انتخاب استان الزامی است" })
      .int()
      .positive("انتخاب استان الزامی است"),
    cityId: z
      .number({ error: "انتخاب شهر الزامی است" })
      .int()
      .positive("انتخاب شهر الزامی است"),
    price: z.coerce.number({ error: "قیمت الزامی است" }).nonnegative("قیمت نامعتبر است").default(0),
    weight: z.coerce.number({ error: "مقدار / وزن الزامی است" }).positive("مقدار باید بیشتر از صفر باشد"),
    isFixedPrice: z.boolean().default(false),
    isNegotiable: z.boolean().default(false),
    isExchangeable: z.boolean().default(false),
    discount: optionalNumber(
      z.coerce
        .number()
        .min(0, "تخفیف نمی‌تواند منفی باشد")
        .max(100, "تخفیف نمی‌تواند بیشتر از ۱۰۰٪ باشد"),
    ),
    latitude: optionalNumber(z.coerce.number().min(-90).max(90)),
    longitude: optionalNumber(z.coerce.number().min(-180).max(180)),
    address: z.string().trim().max(500).optional(),
    district: z.string().trim().max(200).optional(),
    plantedAt: z.string().optional(),
    harvestedAt: z.string().optional(),
    processStatus: z.union([z.enum(OWNER_PRODUCT_PROCESS_STATUSES), z.literal("")]),
    attributes: z.record(z.string(), z.unknown()).optional(),
  })
  .superRefine((data, ctx) => {
    if (!data.isNegotiable && !(data.price > 0)) {
      ctx.addIssue({
        code: "custom",
        path: ["price"],
        message: "وقتی قیمت توافقی نیست، قیمت باید بیشتر از صفر باشد",
      });
    }
    if (!data.processStatus) {
      ctx.addIssue({
        code: "custom",
        path: ["processStatus"],
        message: "وضعیت محصول را انتخاب کنید",
      });
    }
    if (
      data.processStatus &&
      isHarvestDateRequiredForProcessStatus(data.processStatus) &&
      !data.harvestedAt
    ) {
      ctx.addIssue({
        code: "custom",
        path: ["harvestedAt"],
        message: "لطفا زمان برداشت را تعیین کنید",
      });
    }
    if (
      data.processStatus &&
      isMapRequiredForProcessStatus(data.processStatus) &&
      (data.latitude == null || data.longitude == null)
    ) {
      ctx.addIssue({
        code: "custom",
        path: ["latitude"],
        message: "موقعیت روی نقشه را انتخاب کنید",
      });
    }
  });

export type CreateProductFormValues = z.infer<typeof createProductSchema>;

export const CREATE_PRODUCT_STEPS = [
  { id: "media", label: "تصاویر" },
  { id: "details", label: "مشخصات" },
  { id: "pricing", label: "قیمت" },
  { id: "location", label: "موقعیت" },
] as const;

export type CreateProductStepId = (typeof CREATE_PRODUCT_STEPS)[number]["id"];

export const CREATE_PRODUCT_STEP_FIELDS: Record<
  CreateProductStepId,
  (keyof CreateProductFormValues)[]
> = {
  media: [],
  details: ["title", "categoryId", "description", "processStatus", "harvestedAt", "plantedAt", "attributes"],
  pricing: ["price", "weight", "isFixedPrice", "isNegotiable", "isExchangeable", "discount"],
  location: [
    "provinceId",
    "cityId",
    "phone",
    "latitude",
    "longitude",
    "address",
    "district",
  ],
};

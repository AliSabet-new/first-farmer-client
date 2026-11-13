import * as z from "zod";

import { normalizeIranPhone } from "@/lib/phone";
import {
  isHarvestDateRequiredForProcessStatus,
  isMapRequiredForProcessStatus,
  OWNER_PRODUCT_PROCESS_STATUSES,
} from "@/features/products/utils/process-status";
import {
  HARVEST_WINDOW_DAYS_MAX,
  HARVEST_WINDOW_DAYS_MIN,
  PRE_SALE_DAYS_DEFAULT,
  PRE_SALE_DAYS_MAX,
  PRE_SALE_DAYS_MIN,
  usesHarvestWindow,
} from "@/features/products/utils/product-listing-expiry";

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
    weightUnit: z.enum(["kg", "ton", "gram", "pack", "count"]).default("kg"),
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
    preSaleDays: optionalNumber(
      z.coerce
        .number()
        .int()
        .min(PRE_SALE_DAYS_MIN, `حداقل ${PRE_SALE_DAYS_MIN} روز`)
        .max(PRE_SALE_DAYS_MAX, `حداکثر ${PRE_SALE_DAYS_MAX} روز`),
    ),
    harvestWindowDays: z
      .union([z.literal(""), z.null(), z.undefined(), z.nan(), z.coerce.number().int()])
      .transform((value) => {
        if (value === "" || value == null || Number.isNaN(value)) return null;
        return value;
      }),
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
        message: "زمان تقریبی تا شروع برداشت را وارد کنید",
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
    if (data.processStatus === "PRE_SALE") {
      const days = data.preSaleDays ?? PRE_SALE_DAYS_DEFAULT;
      if (days < PRE_SALE_DAYS_MIN || days > PRE_SALE_DAYS_MAX) {
        ctx.addIssue({
          code: "custom",
          path: ["preSaleDays"],
          message: `مدت زمان پیش‌فروش باید بین ${PRE_SALE_DAYS_MIN} تا ${PRE_SALE_DAYS_MAX} روز باشد`,
        });
      }
    }
    if (usesHarvestWindow(data.processStatus)) {
      const days = data.harvestWindowDays;
      if (
        days == null ||
        days < HARVEST_WINDOW_DAYS_MIN ||
        days > HARVEST_WINDOW_DAYS_MAX
      ) {
        ctx.addIssue({
          code: "custom",
          path: ["harvestWindowDays"],
          message: `مدت تقریبی برداشت باید بین ${HARVEST_WINDOW_DAYS_MIN} تا ${HARVEST_WINDOW_DAYS_MAX} روز باشد`,
        });
      }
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
  details: [
    "title",
    "categoryId",
    "description",
    "processStatus",
    "harvestedAt",
    "preSaleDays",
    "harvestWindowDays",
    "attributes",
  ],
  pricing: ["price", "weight", "weightUnit", "isFixedPrice", "isNegotiable", "isExchangeable", "discount"],
  location: ["provinceId", "cityId", "latitude", "longitude", "district"],
};

import * as z from "zod";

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

export const createAdSchema = z
  .object({
    title: z
      .string({ error: "عنوان آگهی الزامی است" })
      .trim()
      .min(3, "عنوان باید حداقل ۳ کاراکتر باشد")
      .max(255, "عنوان نباید بیشتر از ۲۵۵ کاراکتر باشد"),
    description: z
      .string({ error: "توضیحات الزامی است" })
      .trim()
      .min(10, "توضیحات باید حداقل ۱۰ کاراکتر باشد")
      .max(5000, "توضیحات نباید بیشتر از ۵۰۰۰ کاراکتر باشد"),
    contactPhone: z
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
    listingType: z.enum(["SALE", "RENTAL", "WANTED", "SERVICE"]).default("SALE"),
    price: optionalNumber(z.coerce.number().nonnegative("قیمت نامعتبر است")),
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
    attributes: z.record(z.string(), z.unknown()).optional(),
  })
  .superRefine((data, ctx) => {
    if (!data.isNegotiable && !(typeof data.price === "number" && data.price > 0)) {
      ctx.addIssue({
        code: "custom",
        path: ["price"],
        message: "وقتی قیمت توافقی نیست، قیمت باید بیشتر از صفر باشد",
      });
    }
  });

export type CreateAdFormValues = z.infer<typeof createAdSchema>;

export const CREATE_AD_STEPS = [
  { id: "media", label: "تصاویر" },
  { id: "details", label: "مشخصات" },
  { id: "pricing", label: "قیمت" },
  { id: "location", label: "موقعیت" },
] as const;

export type CreateAdStepId = (typeof CREATE_AD_STEPS)[number]["id"];

export const CREATE_AD_STEP_FIELDS: Record<CreateAdStepId, (keyof CreateAdFormValues)[]> = {
  media: [],
  details: ["title", "categoryId", "listingType", "description", "attributes"],
  pricing: ["price", "isFixedPrice", "isNegotiable", "isExchangeable", "discount"],
  location: [
    "provinceId",
    "cityId",
    "contactPhone",
    "latitude",
    "longitude",
    "address",
    "district",
  ],
};

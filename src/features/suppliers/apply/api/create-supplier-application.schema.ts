import { z } from "zod";

import { normalizeIranPhone } from "@/lib/phone";
import {
  SUPPLIER_COOPERATION_TYPES,
  SUPPLIER_PAYMENT_TERMS,
  SUPPLIER_ROLES,
  SUPPLIER_TRANSACTION_TYPES,
} from "@/features/suppliers/apply/supplier-apply.constants";

export const SUPPLIER_APPLY_STEPS = [
  { id: "intro", label: "معرفی کسب‌وکار" },
  { id: "activity", label: "حوزه و نوع فعالیت" },
  { id: "contacts", label: "راه‌های ارتباطی" },
  { id: "media", label: "تصاویر و ویدیو" },
  { id: "review", label: "بازبینی و ارسال" },
] as const;

export type SupplierApplyStepId = (typeof SUPPLIER_APPLY_STEPS)[number]["id"];

export const supplierApplySchema = z
  .object({
    displayName: z.string().trim().min(2, "نام کسب‌وکار الزامی است").max(200),
    description: z.string().max(2000).optional(),
    contactPhone: z
      .string()
      .trim()
      .min(1, "شماره تماس معتبر وارد کنید")
      .transform(normalizeIranPhone)
      .pipe(
        z
          .string()
          .regex(/^0\d{10,12}$/, "شماره تماس معتبر وارد کنید")
          .min(11)
          .max(13),
      ),
    websiteUrl: z.string().max(512).optional(),
    instagramUrl: z.string().max(512).optional(),
    telegramUrl: z.string().max(512).optional(),
    whatsappPhone: z.string().max(20).optional(),
    provinceId: z.number().min(1, "استان را انتخاب کنید"),
    cityId: z.number().min(1, "شهر را انتخاب کنید"),
    addressLine: z.string().trim().max(500).optional(),
    latitude: z.number().min(-90).max(90).optional(),
    longitude: z.number().min(-180).max(180).optional(),
    supplierRoles: z
      .array(z.enum(SUPPLIER_ROLES))
      .min(1, "حداقل یک زمینه فعالیت را انتخاب کنید")
      .max(2, "حداکثر دو زمینه فعالیت قابل انتخاب است"),
    transactionTypes: z
      .array(z.enum(SUPPLIER_TRANSACTION_TYPES))
      .min(1, "حداقل یک نوع معامله را انتخاب کنید"),
    cooperationTypes: z
      .array(z.enum(SUPPLIER_COOPERATION_TYPES))
      .min(1, "حداقل یک نوع همکاری را انتخاب کنید"),
    paymentTerms: z
      .array(z.enum(SUPPLIER_PAYMENT_TERMS))
      .min(1, "حداقل یک شرط پرداخت را انتخاب کنید"),
    interestTags: z
      .array(z.string().trim().min(1).max(80))
      .min(1, "حداقل یک محصول تخصصی قابل تامین انتخاب کنید")
      .max(20),
    coverageProvinceIds: z.array(z.number().int().positive()).default([]),
    coverageNationwide: z.boolean().default(false),
    coverageExport: z.boolean().default(false),
    yearsOfExperience: z.string().optional(),
    termsAccepted: z.boolean(),
  })
  .superRefine((data, ctx) => {
    if (!data.coverageNationwide && !data.coverageExport && data.coverageProvinceIds.length === 0) {
      ctx.addIssue({
        code: "custom",
        message: "حداقل یک منطقه تحت پوشش را انتخاب کنید",
        path: ["coverageProvinceIds"],
      });
    }
    if (!data.termsAccepted) {
      ctx.addIssue({
        code: "custom",
        message: "پذیرش قوانین الزامی است",
        path: ["termsAccepted"],
      });
    }
  });

export type SupplierApplyFormValues = z.infer<typeof supplierApplySchema>;

export const SUPPLIER_APPLY_STEP_FIELDS: Record<
  Exclude<SupplierApplyStepId, "review">,
  (keyof SupplierApplyFormValues)[]
> = {
  intro: ["displayName", "description", "provinceId", "cityId", "contactPhone", "addressLine"],
  activity: [
    "supplierRoles",
    "transactionTypes",
    "cooperationTypes",
    "paymentTerms",
    "interestTags",
    "coverageProvinceIds",
    "coverageNationwide",
    "coverageExport",
    "yearsOfExperience",
  ],
  contacts: ["instagramUrl", "telegramUrl", "whatsappPhone", "websiteUrl"],
  media: [],
};

const isPhoneReady = (phone: string | undefined) => {
  const digits = (phone ?? "").replace(/\D/g, "");
  return digits.length >= 10 && digits.length <= 13;
};

/** Soft readiness check used to enable/disable Continue — mirrors required fields per step. */
export const isSupplierApplyStepReady = (
  stepId: SupplierApplyStepId,
  values: SupplierApplyFormValues,
) => {
  switch (stepId) {
    case "intro":
      return (
        values.displayName.trim().length >= 2 &&
        values.provinceId > 0 &&
        values.cityId > 0 &&
        isPhoneReady(values.contactPhone)
      );
    case "activity":
      return (
        values.supplierRoles.length > 0 &&
        values.transactionTypes.length > 0 &&
        values.cooperationTypes.length > 0 &&
        values.paymentTerms.length > 0 &&
        values.interestTags.length > 0 &&
        (values.coverageNationwide ||
          values.coverageExport ||
          values.coverageProvinceIds.length > 0)
      );
    case "contacts":
      return true;
    case "media":
      return true;
    case "review":
      return Boolean(values.termsAccepted);
    default:
      return false;
  }
};

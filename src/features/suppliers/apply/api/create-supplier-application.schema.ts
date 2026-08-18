import { z } from "zod";

import { normalizeIranPhone } from "@/lib/phone";
import {
  INPUTS_SUPPLIER_CATEGORIES,
  INPUTS_SUPPLIER_ROLES,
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

export const SUPPLIER_APPLICATION_CATEGORIES = ["SUPPLIER", "INPUTS"] as const;
export type SupplierApplyCategory = (typeof SUPPLIER_APPLICATION_CATEGORIES)[number];

export const supplierApplySchema = z
  .object({
    applicationCategory: z.enum(SUPPLIER_APPLICATION_CATEGORIES).default("SUPPLIER"),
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
    supplierRoles: z.array(z.enum(SUPPLIER_ROLES)).max(2).default([]),
    kindPayload: z.record(z.string(), z.unknown()).default({}),
    transactionTypes: z.array(z.enum(SUPPLIER_TRANSACTION_TYPES)).default([]),
    cooperationTypes: z.array(z.enum(SUPPLIER_COOPERATION_TYPES)).default([]),
    paymentTerms: z.array(z.enum(SUPPLIER_PAYMENT_TERMS)).default([]),
    interestTags: z.array(z.string().trim().min(1).max(80)).max(20).default([]),
    coverageProvinceIds: z.array(z.number().int().positive()).default([]),
    coverageNationwide: z.boolean().default(false),
    coverageExport: z.boolean().default(false),
    yearsOfExperience: z.string().optional(),
    termsAccepted: z.boolean(),
  })
  .superRefine((data, ctx) => {
    const cat = data.applicationCategory ?? "SUPPLIER";

    if (cat === "SUPPLIER") {
      if (!data.supplierRoles?.length) {
        ctx.addIssue({ code: "custom", message: "حداقل یک زمینه فعالیت را انتخاب کنید", path: ["supplierRoles"] });
      } else if (data.supplierRoles.length > 2) {
        ctx.addIssue({ code: "custom", message: "حداکثر دو زمینه فعالیت قابل انتخاب است", path: ["supplierRoles"] });
      }
      if (!data.transactionTypes?.length) {
        ctx.addIssue({ code: "custom", message: "حداقل یک نوع معامله را انتخاب کنید", path: ["transactionTypes"] });
      }
      if (!data.cooperationTypes?.length) {
        ctx.addIssue({ code: "custom", message: "حداقل یک نوع همکاری را انتخاب کنید", path: ["cooperationTypes"] });
      }
      if (!data.paymentTerms?.length) {
        ctx.addIssue({ code: "custom", message: "حداقل یک شرط پرداخت را انتخاب کنید", path: ["paymentTerms"] });
      }
      if (!data.interestTags?.length) {
        ctx.addIssue({ code: "custom", message: "حداقل یک محصول تخصصی قابل تامین انتخاب کنید", path: ["interestTags"] });
      }
    }

    if (cat === "INPUTS") {
      const inputsCategoriesRaw = data.kindPayload?.inputsCategories;
      const inputsRolesRaw = data.kindPayload?.inputsRoles;
      const inputsCategories = Array.isArray(inputsCategoriesRaw)
        ? inputsCategoriesRaw.filter(
            (item): item is (typeof INPUTS_SUPPLIER_CATEGORIES)[number] =>
              typeof item === "string" &&
              (INPUTS_SUPPLIER_CATEGORIES as readonly string[]).includes(item),
          )
        : [];
      const inputsRoles = Array.isArray(inputsRolesRaw)
        ? inputsRolesRaw.filter(
            (item): item is (typeof INPUTS_SUPPLIER_ROLES)[number] =>
              typeof item === "string" &&
              (INPUTS_SUPPLIER_ROLES as readonly string[]).includes(item),
          )
        : [];
      if (!inputsCategories.length) {
        ctx.addIssue({ code: "custom", message: "حداقل یک دسته‌بندی نهاده را انتخاب کنید", path: ["kindPayload", "inputsCategories"] });
      } else if (inputsCategories.length > 2) {
        ctx.addIssue({ code: "custom", message: "حداکثر دو دسته‌بندی نهاده قابل انتخاب است", path: ["kindPayload", "inputsCategories"] });
      }
      if (!inputsRoles.length) {
        ctx.addIssue({ code: "custom", message: "حداقل یک نقش فعالیت را انتخاب کنید", path: ["kindPayload", "inputsRoles"] });
      }
      if (!data.transactionTypes?.length) {
        ctx.addIssue({ code: "custom", message: "حداقل یک نوع معامله را انتخاب کنید", path: ["transactionTypes"] });
      }
      if (!data.cooperationTypes?.length) {
        ctx.addIssue({ code: "custom", message: "حداقل یک نوع همکاری را انتخاب کنید", path: ["cooperationTypes"] });
      }
      if (!data.paymentTerms?.length) {
        ctx.addIssue({ code: "custom", message: "حداقل یک شرط پرداخت را انتخاب کنید", path: ["paymentTerms"] });
      }
    }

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
    "applicationCategory",
    "supplierRoles",
    "kindPayload",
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
    case "activity": {
      const cat = values.applicationCategory ?? "SUPPLIER";
      const inputsCategories = Array.isArray(values.kindPayload?.inputsCategories)
        ? values.kindPayload.inputsCategories
        : [];
      const inputsRoles = Array.isArray(values.kindPayload?.inputsRoles)
        ? values.kindPayload.inputsRoles
        : [];
      const hasRoles = cat === "INPUTS"
        ? inputsCategories.length > 0 && inputsRoles.length > 0
        : values.supplierRoles.length > 0;
      const hasInterest = cat === "INPUTS" ? true : values.interestTags.length > 0;
      return (
        hasRoles &&
        values.transactionTypes.length > 0 &&
        values.cooperationTypes.length > 0 &&
        values.paymentTerms.length > 0 &&
        hasInterest &&
        (values.coverageNationwide ||
          values.coverageExport ||
          values.coverageProvinceIds.length > 0)
      );
    }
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

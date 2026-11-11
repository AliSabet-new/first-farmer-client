import { z } from "zod";

import { isValidIranianNationalId } from "@/lib/iran-national-id";
import { normalizeIranPhone } from "@/lib/phone";
import type { BusinessKind } from "@/features/businesses/business-kind";
import {
  EQUIPMENT_ACTIVITY_CATEGORIES,
  EQUIPMENT_SUPPLIER_ROLES,
  INPUTS_ACTIVITY_CATEGORIES,
  INPUTS_SUPPLIER_ROLES,
  normalizeSupplierRoles,
  PRODUCT_ACTIVITY_CATEGORIES,
  PRODUCT_SUPPLIER_ROLES,
  SUPPLIER_COOPERATION_TYPES,
  SUPPLIER_PAYMENT_TERMS,
} from "@/features/suppliers/apply/supplier-apply.constants";

export const SUPPLIER_APPLY_STEPS = [
  { id: "intro", label: "معرفی کسب‌وکار" },
  { id: "activity", label: "حوزه و نوع فعالیت" },
  { id: "contacts", label: "راه‌های ارتباطی" },
  { id: "media", label: "تصاویر و ویدیو" },
  { id: "identity", label: "احراز هویت" },
  { id: "review", label: "بازبینی و ارسال" },
] as const;

export type SupplierApplyStepId = (typeof SUPPLIER_APPLY_STEPS)[number]["id"];

const PRODUCT_ROLE_SET = new Set<string>(PRODUCT_SUPPLIER_ROLES);
const INPUTS_ROLE_SET = new Set<string>(INPUTS_SUPPLIER_ROLES);
const EQUIPMENT_ROLE_SET = new Set<string>(EQUIPMENT_SUPPLIER_ROLES);
const INPUTS_CATEGORY_SET = new Set<string>(INPUTS_ACTIVITY_CATEGORIES);
const EQUIPMENT_CATEGORY_SET = new Set<string>(EQUIPMENT_ACTIVITY_CATEGORIES);
const PRODUCT_CATEGORY_SET = new Set<string>(PRODUCT_ACTIVITY_CATEGORIES);
const PAYMENT_TERM_SET = new Set<string>(SUPPLIER_PAYMENT_TERMS);
const COOPERATION_TYPE_SET = new Set<string>(SUPPLIER_COOPERATION_TYPES);

export const supplierApplySchema = z
  .object({
    displayName: z
      .string()
      .trim()
      .min(3, "نام کسب‌وکار باید حداقل ۳ کاراکتر باشد")
      .max(200),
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
      .preprocess(
        (value) =>
          normalizeSupplierRoles(Array.isArray(value) ? value.map(String) : []),
        z.array(z.string()),
      )
      .pipe(
        z
          .array(z.string())
          .min(1, "حداقل یک زمینه فعالیت را انتخاب کنید")
          .max(2, "حداکثر دو زمینه فعالیت قابل انتخاب است"),
      ),
    activityCategories: z
      .array(z.string().trim().min(1).max(80))
      .min(1, "حداقل یک دسته فعالیت انتخاب کنید"),
    transactionTypes: z.array(z.string()).default([]),
    cooperationTypes: z.array(z.string()).default([]),
    paymentTerms: z.array(z.string()).default([]),
    interestTags: z.array(z.string().trim().min(1).max(80)).max(20).default([]),
    specialtyProduct: z.string().trim().max(80).optional(),
    coverageProvinceIds: z.array(z.number().int().positive()).default([]),
    coverageNationwide: z.boolean().default(false),
    coverageExport: z.boolean().default(false),
    yearsOfExperience: z.string().optional(),
    nationalId: z.string().trim(),
    fatherName: z.string().trim().max(80),
    referralCode: z.string().trim().max(40).optional(),
    termsAccepted: z.boolean(),
  })
  .superRefine((data, ctx) => {
    const hasLatitude = data.latitude != null;
    const hasLongitude = data.longitude != null;
    if (hasLatitude !== hasLongitude) {
      ctx.addIssue({
        code: "custom",
        message: "عرض و طول جغرافیایی باید با هم ثبت شوند.",
        path: ["latitude"],
      });
    }

    if (
      !data.coverageNationwide &&
      !data.coverageExport &&
      data.coverageProvinceIds.length === 0
    ) {
      ctx.addIssue({
        code: "custom",
        message: "حداقل یک منطقه تحت پوشش را انتخاب کنید",
        path: ["coverageProvinceIds"],
      });
    }
    if (!isValidIranianNationalId(data.nationalId.trim())) {
      ctx.addIssue({
        code: "custom",
        message: "کد ملی معتبر وارد کنید",
        path: ["nationalId"],
      });
    }
    if (data.fatherName.trim().length < 2) {
      ctx.addIssue({
        code: "custom",
        message: "نام پدر را وارد کنید",
        path: ["fatherName"],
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

export const createSupplierApplySchema = (
  kind: BusinessKind,
  options?: { productCategorySlugs?: ReadonlySet<string> },
) =>
  supplierApplySchema.superRefine((data, ctx) => {
    const roleSet =
      kind === "INPUTS"
        ? INPUTS_ROLE_SET
        : kind === "EQUIPMENT"
          ? EQUIPMENT_ROLE_SET
          : PRODUCT_ROLE_SET;
    if (data.supplierRoles.some((role) => !roleSet.has(role))) {
      ctx.addIssue({
        code: "custom",
        message: "زمینه فعالیت انتخاب‌شده معتبر نیست",
        path: ["supplierRoles"],
      });
    }
    if (
      kind === "INPUTS" &&
      data.activityCategories.some((item) => !INPUTS_CATEGORY_SET.has(item))
    ) {
      ctx.addIssue({
        code: "custom",
        message: "دسته فعالیت انتخاب‌شده معتبر نیست",
        path: ["activityCategories"],
      });
    }
    if (
      kind === "EQUIPMENT" &&
      data.activityCategories.some((item) => !EQUIPMENT_CATEGORY_SET.has(item))
    ) {
      ctx.addIssue({
        code: "custom",
        message: "دسته فعالیت انتخاب‌شده معتبر نیست",
        path: ["activityCategories"],
      });
    }
    if (kind === "PRODUCT") {
      const allowed = new Set<string>([
        ...PRODUCT_CATEGORY_SET,
        ...(options?.productCategorySlugs ?? []),
      ]);
      if (
        allowed.size > 0 &&
        data.activityCategories.some((item) => !allowed.has(item))
      ) {
        ctx.addIssue({
          code: "custom",
          message: "حوزه فعالیت انتخاب‌شده معتبر نیست",
          path: ["activityCategories"],
        });
      }
    }
    if (data.cooperationTypes.length === 0) {
      ctx.addIssue({
        code: "custom",
        message: "حداقل یک نوع همکاری را انتخاب کنید",
        path: ["cooperationTypes"],
      });
    } else if (
      data.cooperationTypes.some((item) => !COOPERATION_TYPE_SET.has(item))
    ) {
      ctx.addIssue({
        code: "custom",
        message: "نوع همکاری انتخاب‌شده معتبر نیست",
        path: ["cooperationTypes"],
      });
    }
    if (data.paymentTerms.length === 0) {
      ctx.addIssue({
        code: "custom",
        message: "حداقل یک شرط پرداخت را انتخاب کنید",
        path: ["paymentTerms"],
      });
    } else if (data.paymentTerms.some((item) => !PAYMENT_TERM_SET.has(item))) {
      ctx.addIssue({
        code: "custom",
        message: "شرط پرداخت انتخاب‌شده معتبر نیست",
        path: ["paymentTerms"],
      });
    }
  });

export const SUPPLIER_APPLY_STEP_FIELDS: Record<
  Exclude<SupplierApplyStepId, "review">,
  (keyof SupplierApplyFormValues)[]
> = {
  intro: [
    "displayName",
    "description",
    "provinceId",
    "cityId",
    "contactPhone",
    "addressLine",
  ],
  activity: [
    "supplierRoles",
    "activityCategories",
    "cooperationTypes",
    "paymentTerms",
    "interestTags",
    "specialtyProduct",
    "coverageProvinceIds",
    "coverageNationwide",
    "coverageExport",
    "yearsOfExperience",
  ],
  contacts: ["instagramUrl", "telegramUrl", "whatsappPhone", "websiteUrl"],
  media: [],
  identity: ["nationalId", "fatherName", "referralCode"],
};

const isPhoneReady = (phone: string | undefined) => {
  const digits = (phone ?? "").replace(/\D/g, "");
  return digits.length >= 10 && digits.length <= 13;
};

/** Soft readiness check used to enable/disable Continue — mirrors required fields per step. */
export const isSupplierApplyStepReady = (
  stepId: SupplierApplyStepId,
  values: SupplierApplyFormValues,
  kind: BusinessKind = "PRODUCT",
) => {
  switch (stepId) {
    case "intro":
      return (
        values.displayName.trim().length >= 3 &&
        values.provinceId > 0 &&
        values.cityId > 0 &&
        isPhoneReady(values.contactPhone)
      );
    case "activity":
      return (
        values.supplierRoles.length > 0 &&
        values.activityCategories.length > 0 &&
        values.cooperationTypes.length > 0 &&
        values.paymentTerms.length > 0 &&
        (values.coverageNationwide ||
          values.coverageExport ||
          values.coverageProvinceIds.length > 0)
      );
    case "contacts":
      return true;
    case "media":
      return true;
    case "identity":
      return (
        isValidIranianNationalId(values.nationalId.trim()) &&
        values.fatherName.trim().length >= 2
      );
    case "review":
      return Boolean(values.termsAccepted);
    default:
      return false;
  }
};

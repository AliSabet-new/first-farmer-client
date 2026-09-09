import { z } from "zod";

import { normalizeIranPhone } from "@/lib/phone";
import {
  COMBINE_CROPS,
  DRONE_OPERATION_TYPES,
  LAB_TEST_MENU,
} from "@/features/service-providers/apply/service-provider-apply.constants";
import type { ServiceCategoryPhase0 } from "@/features/service-providers/service-category.registry";

export const SERVICE_PROVIDER_APPLY_STEPS = [
  { id: "intro", label: "معرفی خدمات‌دهنده" },
  { id: "activity", label: "تخصص و پوشش" },
  { id: "contacts", label: "محل فعالیت" },
  { id: "media", label: "تصاویر" },
  { id: "review", label: "بازبینی و ارسال" },
] as const;

export type ServiceProviderApplyStepId =
  (typeof SERVICE_PROVIDER_APPLY_STEPS)[number]["id"];

const DRONE_OP_SET = new Set<string>(DRONE_OPERATION_TYPES);
const COMBINE_CROP_SET = new Set<string>(COMBINE_CROPS);
const LAB_TEST_SET = new Set<string>(LAB_TEST_MENU);

export const serviceProviderApplySchema = z
  .object({
    displayName: z
      .string()
      .trim()
      .min(3, "نام نمایشی باید حداقل ۳ کاراکتر باشد")
      .max(200),
    description: z
      .string()
      .trim()
      .min(40, "معرفی باید حداقل ۴۰ کاراکتر باشد")
      .max(2000),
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
    addressLine: z
      .string()
      .trim()
      .min(5, "آدرس دقیق محل فعالیت را وارد کنید")
      .max(500),
    latitude: z.number().min(-90).max(90).optional(),
    longitude: z.number().min(-180).max(180).optional(),
    yearsOfExperience: z.string().trim().optional().default(""),
    droneOperationTypes: z.array(z.string()).default([]),
    droneFleetCount: z.string().optional(),
    droneModel: z.string().trim().max(120).optional(),
    combineCrops: z.array(z.string()).default([]),
    combineFleetCount: z.string().optional(),
    combineIncludesOperator: z.boolean().default(true),
    labTestMenu: z.array(z.string()).default([]),
    labTurnaroundDays: z.string().optional(),
    coverageProvinceIds: z.array(z.number().int().positive()).default([]),
    coverageNationwide: z.boolean().default(false),
    coverageNotes: z.string().trim().max(2000).optional(),
    defaultServiceRadiusKm: z.string().optional(),
    termsAccepted: z.boolean(),
  })
  .superRefine((data, ctx) => {
    if (!data.termsAccepted) {
      ctx.addIssue({
        code: "custom",
        message: "پذیرش قوانین الزامی است",
        path: ["termsAccepted"],
      });
    }
  });

export type ServiceProviderApplyFormValues = z.infer<
  typeof serviceProviderApplySchema
>;

const optionalPositiveInt = (
  raw: string | undefined,
  path: string,
  ctx: z.RefinementCtx,
  label: string,
) => {
  const trimmed = raw?.trim();
  if (!trimmed) return;
  const n = Number(trimmed);
  if (!Number.isFinite(n) || !Number.isInteger(n) || n < 1 || n > 999) {
    ctx.addIssue({
      code: "custom",
      message: `${label} باید عدد صحیح بین ۱ تا ۹۹۹ باشد`,
      path: [path],
    });
  }
};

export const createServiceProviderApplySchema = (
  category: ServiceCategoryPhase0,
) =>
  serviceProviderApplySchema.superRefine((data, ctx) => {
    if (data.latitude == null || data.longitude == null) {
      ctx.addIssue({
        code: "custom",
        message: "موقعیت روی نقشه الزامی است",
        path: ["latitude"],
      });
    }

    if (category === "DRONE") {
      if (data.droneOperationTypes.length === 0) {
        ctx.addIssue({
          code: "custom",
          message: "حداقل یک نوع عملیات را انتخاب کنید",
          path: ["droneOperationTypes"],
        });
      } else if (
        data.droneOperationTypes.some((item) => !DRONE_OP_SET.has(item))
      ) {
        ctx.addIssue({
          code: "custom",
          message: "نوع عملیات انتخاب‌شده معتبر نیست",
          path: ["droneOperationTypes"],
        });
      }
      optionalPositiveInt(data.droneFleetCount, "droneFleetCount", ctx, "تعداد پهپاد");
    }

    if (category === "COMBINE") {
      if (data.combineCrops.length === 0) {
        ctx.addIssue({
          code: "custom",
          message: "حداقل یک محصول قابل برداشت را انتخاب کنید",
          path: ["combineCrops"],
        });
      } else if (
        data.combineCrops.some((item) => !COMBINE_CROP_SET.has(item))
      ) {
        ctx.addIssue({
          code: "custom",
          message: "محصول انتخاب‌شده معتبر نیست",
          path: ["combineCrops"],
        });
      }
      optionalPositiveInt(
        data.combineFleetCount,
        "combineFleetCount",
        ctx,
        "تعداد کمباین",
      );
    }

    if (category === "LAB") {
      if (data.labTestMenu.length === 0) {
        ctx.addIssue({
          code: "custom",
          message: "حداقل یک نوع آزمایش را انتخاب کنید",
          path: ["labTestMenu"],
        });
      } else if (data.labTestMenu.some((item) => !LAB_TEST_SET.has(item))) {
        ctx.addIssue({
          code: "custom",
          message: "نوع آزمایش انتخاب‌شده معتبر نیست",
          path: ["labTestMenu"],
        });
      }
    }

    const yearsRaw = data.yearsOfExperience?.trim();
    if (yearsRaw) {
      const years = Number(yearsRaw);
      if (!Number.isFinite(years) || years < 0 || years > 80) {
        ctx.addIssue({
          code: "custom",
          message: "سابقه کار باید بین ۰ تا ۸۰ سال باشد",
          path: ["yearsOfExperience"],
        });
      }
    }

    const radiusRaw = data.defaultServiceRadiusKm?.trim();
    if (radiusRaw) {
      const radius = Number(radiusRaw);
      if (!Number.isFinite(radius) || radius < 1 || radius > 500) {
        ctx.addIssue({
          code: "custom",
          message: "شعاع خدمت باید بین ۱ تا ۵۰۰ کیلومتر باشد",
          path: ["defaultServiceRadiusKm"],
        });
      }
    }
  });

export const SERVICE_PROVIDER_APPLY_STEP_FIELDS: Record<
  Exclude<ServiceProviderApplyStepId, "review">,
  (keyof ServiceProviderApplyFormValues)[]
> = {
  intro: ["displayName", "description", "contactPhone"],
  activity: [
    "yearsOfExperience",
    "droneOperationTypes",
    "droneFleetCount",
    "droneModel",
    "combineCrops",
    "combineFleetCount",
    "combineIncludesOperator",
    "labTestMenu",
    "labTurnaroundDays",
    "coverageProvinceIds",
    "coverageNationwide",
    "coverageNotes",
    "defaultServiceRadiusKm",
  ],
  contacts: ["addressLine", "latitude", "longitude"],
  media: [],
};

const isPhoneReady = (phone: string | undefined) => {
  const digits = (phone ?? "").replace(/\D/g, "");
  return digits.length >= 10 && digits.length <= 13;
};

export const isServiceProviderApplyStepReady = (
  stepId: ServiceProviderApplyStepId,
  values: ServiceProviderApplyFormValues,
  category: ServiceCategoryPhase0,
) => {
  switch (stepId) {
    case "intro":
      return (
        values.displayName.trim().length >= 3 &&
        (values.description?.trim().length ?? 0) >= 40 &&
        isPhoneReady(values.contactPhone)
      );
    case "activity": {
      if (category === "DRONE") return values.droneOperationTypes.length > 0;
      if (category === "COMBINE") return values.combineCrops.length > 0;
      if (category === "LAB") return values.labTestMenu.length > 0;
      return false;
    }
    case "contacts":
      return (
        (values.addressLine?.trim().length ?? 0) >= 5 &&
        values.latitude != null &&
        values.longitude != null
      );
    case "media":
      return true;
    case "review":
      return Boolean(values.termsAccepted);
    default:
      return false;
  }
};

export const buildSpecialtyPayload = (
  category: ServiceCategoryPhase0,
  values: ServiceProviderApplyFormValues,
): Record<string, unknown> => {
  if (category === "DRONE") {
    return {
      schemaId: "drone_v1",
      operationTypes: values.droneOperationTypes,
      fleetCount: values.droneFleetCount?.trim()
        ? Number(values.droneFleetCount)
        : null,
      model: values.droneModel?.trim() || null,
    };
  }
  if (category === "COMBINE") {
    return {
      schemaId: "combine_v1",
      crops: values.combineCrops,
      fleetCount: values.combineFleetCount?.trim()
        ? Number(values.combineFleetCount)
        : null,
      includesOperator: Boolean(values.combineIncludesOperator),
    };
  }
  return {
    schemaId: "lab_v1",
    testMenu: values.labTestMenu,
    turnaroundDays: values.labTurnaroundDays?.trim()
      ? Number(values.labTurnaroundDays)
      : null,
  };
};

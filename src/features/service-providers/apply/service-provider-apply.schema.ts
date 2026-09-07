import { z } from "zod";

import { normalizeIranPhone } from "@/lib/phone";
import type { ServiceCategoryPhase0 } from "@/features/service-providers/service-category.registry";
import {
  COMBINE_CROPS,
  DRONE_OPERATION_TYPES,
  LAB_TEST_MENU,
} from "@/features/service-providers/apply/service-provider-apply.constants";
import { serviceCategoriesRequireHomeCity } from "@/features/service-providers/service-category.registry";

export const SERVICE_PROVIDER_APPLY_STEPS = [
  { id: "intro", label: "معرفی خدمات‌دهنده" },
  { id: "category", label: "تخصص و دسته" },
  { id: "coverage", label: "محدوده خدمت" },
  { id: "media", label: "تصاویر" },
  { id: "review", label: "بازبینی و ارسال" },
] as const;

export type ServiceProviderApplyStepId =
  (typeof SERVICE_PROVIDER_APPLY_STEPS)[number]["id"];

const DRONE_OP_SET = new Set<string>(DRONE_OPERATION_TYPES);
const COMBINE_CROP_SET = new Set<string>(COMBINE_CROPS);
const LAB_TEST_SET = new Set<string>(LAB_TEST_MENU);

const optionalUrl = z.string().trim().max(512).optional().or(z.literal(""));

const optionalPhone = z.string().trim().max(20).optional().or(z.literal(""));

export const serviceProviderApplySchema = z
  .object({
    displayName: z
      .string()
      .trim()
      .min(3, "نام نمایشی باید حداقل ۳ کاراکتر باشد")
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
    whatsappPhone: optionalPhone,
    instagramUrl: optionalUrl,
    telegramUrl: optionalUrl,
    websiteUrl: optionalUrl,
    provinceId: z.number().int().min(0),
    cityId: z.number().int().min(0),
    addressLine: z.string().trim().max(500).optional(),
    latitude: z.number().min(-90).max(90).optional(),
    longitude: z.number().min(-180).max(180).optional(),
    yearsOfExperience: z.string().optional(),
    interestTags: z.array(z.string().trim().min(1).max(80)).max(20).default([]),

    /** DRONE specialty */
    droneOperationTypes: z.array(z.string()).default([]),
    dronePayloadKg: z.string().optional(),
    droneTankLiters: z.string().optional(),
    droneFleetCount: z.string().optional(),
    droneModel: z.string().trim().max(120).optional(),
    droneCertificationsNotes: z.string().max(1000).optional(),

    /** COMBINE specialty */
    combineHeaderWidthM: z.string().optional(),
    combineCrops: z.array(z.string()).default([]),
    combineFleetCount: z.string().optional(),
    combineIncludesOperator: z.boolean().default(true),
    combineHarvestSeasonNotes: z.string().max(1000).optional(),

    /** LAB specialty */
    labTestMenu: z.array(z.string()).default([]),
    labTurnaroundDays: z.string().optional(),
    labSampleDropoff: z.boolean().default(false),
    labSamplePickup: z.boolean().default(false),
    labHoursNotes: z.string().trim().max(500).optional(),
    labAccreditationNotes: z.string().trim().max(1000).optional(),

    coverageProvinceIds: z.array(z.number().int().positive()).default([]),
    coverageNationwide: z.boolean().default(false),
    coverageNotes: z.string().trim().max(2000).optional(),
    defaultServiceRadiusKm: z.string().optional(),
    presenceSharingEnabled: z.boolean().default(false),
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

    if (!data.coverageNationwide && data.coverageProvinceIds.length === 0) {
      ctx.addIssue({
        code: "custom",
        message: "حداقل یک استان تحت پوشش را انتخاب کنید",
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

export type ServiceProviderApplyFormValues = z.infer<
  typeof serviceProviderApplySchema
>;

const optionalPositiveIntString = (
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
    if (serviceCategoriesRequireHomeCity([category])) {
      if (!data.provinceId || data.provinceId < 1) {
        ctx.addIssue({
          code: "custom",
          message: "استان را انتخاب کنید",
          path: ["provinceId"],
        });
      }
      if (!data.cityId || data.cityId < 1) {
        ctx.addIssue({
          code: "custom",
          message: "شهر را انتخاب کنید",
          path: ["cityId"],
        });
      }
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
      optionalPositiveIntString(
        data.droneFleetCount,
        "droneFleetCount",
        ctx,
        "تعداد پهپاد",
      );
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
      optionalPositiveIntString(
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
  intro: [
    "displayName",
    "description",
    "provinceId",
    "cityId",
    "contactPhone",
    "whatsappPhone",
    "instagramUrl",
    "telegramUrl",
    "websiteUrl",
    "addressLine",
    "latitude",
    "longitude",
  ],
  category: [
    "yearsOfExperience",
    "interestTags",
    "droneOperationTypes",
    "dronePayloadKg",
    "droneTankLiters",
    "droneFleetCount",
    "droneModel",
    "droneCertificationsNotes",
    "combineHeaderWidthM",
    "combineCrops",
    "combineFleetCount",
    "combineIncludesOperator",
    "combineHarvestSeasonNotes",
    "labTestMenu",
    "labTurnaroundDays",
    "labSampleDropoff",
    "labSamplePickup",
    "labHoursNotes",
    "labAccreditationNotes",
  ],
  coverage: [
    "coverageProvinceIds",
    "coverageNationwide",
    "coverageNotes",
    "defaultServiceRadiusKm",
    "presenceSharingEnabled",
  ],
  media: [],
};

const isPhoneReady = (phone: string | undefined) => {
  const digits = (phone ?? "").replace(/\D/g, "");
  return digits.length >= 10 && digits.length <= 13;
};

/** Soft readiness check used to enable/disable Continue — mirrors required fields per step. */
export const isServiceProviderApplyStepReady = (
  stepId: ServiceProviderApplyStepId,
  values: ServiceProviderApplyFormValues,
  category: ServiceCategoryPhase0,
) => {
  const requiresHomeCity = serviceCategoriesRequireHomeCity([category]);
  switch (stepId) {
    case "intro":
      return (
        values.displayName.trim().length >= 3 &&
        isPhoneReady(values.contactPhone) &&
        (!requiresHomeCity || (values.provinceId > 0 && values.cityId > 0))
      );
    case "category":
      if (category === "DRONE") return values.droneOperationTypes.length > 0;
      if (category === "COMBINE") return values.combineCrops.length > 0;
      if (category === "LAB") return values.labTestMenu.length > 0;
      return false;
    case "coverage":
      return values.coverageNationwide || values.coverageProvinceIds.length > 0;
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
      payloadKg: values.dronePayloadKg?.trim()
        ? Number(values.dronePayloadKg)
        : null,
      tankLiters: values.droneTankLiters?.trim()
        ? Number(values.droneTankLiters)
        : null,
      fleetCount: values.droneFleetCount?.trim()
        ? Number(values.droneFleetCount)
        : null,
      model: values.droneModel?.trim() || null,
      certificationsNotes: values.droneCertificationsNotes?.trim() || null,
    };
  }
  if (category === "COMBINE") {
    return {
      schemaId: "combine_v1",
      headerWidthM: values.combineHeaderWidthM?.trim()
        ? Number(values.combineHeaderWidthM)
        : null,
      crops: values.combineCrops,
      fleetCount: values.combineFleetCount?.trim()
        ? Number(values.combineFleetCount)
        : null,
      includesOperator: Boolean(values.combineIncludesOperator),
      harvestSeasonNotes: values.combineHarvestSeasonNotes?.trim() || null,
    };
  }
  return {
    schemaId: "lab_v1",
    testMenu: values.labTestMenu,
    turnaroundDays: values.labTurnaroundDays?.trim()
      ? Number(values.labTurnaroundDays)
      : null,
    sampleDropoff: Boolean(values.labSampleDropoff),
    samplePickup: Boolean(values.labSamplePickup),
    hoursNotes: values.labHoursNotes?.trim() || null,
    accreditationNotes: values.labAccreditationNotes?.trim() || null,
  };
};

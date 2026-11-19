import { z } from "zod";

import { isValidIranianNationalId } from "@/lib/iran-national-id";
import { isValidIranPhone, normalizeIranPhone } from "@/lib/phone";
import {
  COMBINE_CROPS,
  DRONE_OPERATION_TYPES,
  GREENHOUSE_CLIMATE,
  GREENHOUSE_FACILITY_TYPES,
  GREENHOUSE_SUBSTRATES,
  GREENHOUSE_GROWING_SYSTEMS,
  LAB_TEST_MENU,
} from "@/features/service-providers/apply/service-provider-apply.constants";
import type { ServiceCategoryPhase0 } from "@/features/service-providers/service-category.registry";

export const SERVICE_PROVIDER_APPLY_STEPS = [
  { id: "intro", label: "معرفی خدمات‌دهنده" },
  { id: "activity", label: "تخصص و پوشش" },
  { id: "contacts", label: "محل فعالیت" },
  { id: "media", label: "تصاویر" },
  { id: "identity", label: "احراز هویت" },
  { id: "review", label: "بازبینی و ارسال" },
] as const;

export type ServiceProviderApplyStepId =
  (typeof SERVICE_PROVIDER_APPLY_STEPS)[number]["id"];

const DRONE_OP_SET = new Set<string>(DRONE_OPERATION_TYPES);
const COMBINE_CROP_SET = new Set<string>(COMBINE_CROPS);
const LAB_TEST_SET = new Set<string>(LAB_TEST_MENU);
const GH_FACILITY_SET = new Set<string>(GREENHOUSE_FACILITY_TYPES);
const GH_SYSTEM_SET = new Set<string>(GREENHOUSE_GROWING_SYSTEMS);
const GH_CLIMATE_SET = new Set<string>(GREENHOUSE_CLIMATE);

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
      .min(10, "معرفی باید حداقل ۱۰ کاراکتر باشد")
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
    addressLine: z.string().trim().max(500).optional().default(""),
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
    ghFacilityTypes: z.array(z.string()).default([]),
    ghCoveredArea: z.string().optional().default(""),
    ghGrowingSystems: z.array(z.string()).default([]),
    ghClimate: z.string().optional().default(""),
    ghPrimaryCrops: z.string().optional().default(""),
    ghOffersNursery: z.boolean().default(true),
    ghOffersCapacity: z.boolean().default(false),
    ghOffersSpace: z.boolean().default(false),
    ghPickup: z.boolean().default(true),
    ghDelivery: z.boolean().default(false),
    ghDefaultSubstrate: z.string().optional().default(""),
    ghOrderNotes: z.string().trim().max(500).optional().default(""),
    ghContactHours: z.string().trim().max(120).optional().default(""),
    coverageProvinceIds: z.array(z.number().int().positive()).default([]),
    coverageNationwide: z.boolean().default(false),
    coverageNotes: z.string().trim().max(2000).optional(),
    nationalId: z.string().trim(),
    referralCode: z.string().trim().max(40).optional(),
    termsAccepted: z.boolean(),
  })
  .superRefine((data, ctx) => {
    if (!isValidIranianNationalId(data.nationalId.trim())) {
      ctx.addIssue({
        code: "custom",
        message: "کد ملی معتبر وارد کنید",
        path: ["nationalId"],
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

    if (category === "GREENHOUSE") {
      if (
        data.ghFacilityTypes.length === 0 ||
        data.ghFacilityTypes.some((item) => !GH_FACILITY_SET.has(item))
      ) {
        ctx.addIssue({
          code: "custom",
          message: "حداقل یک نوع سازه معتبر انتخاب کنید",
          path: ["ghFacilityTypes"],
        });
      }
      const area = Number(data.ghCoveredArea);
      if (!Number.isFinite(area) || area <= 0) {
        ctx.addIssue({
          code: "custom",
          message: "مساحت پوشش را به متر مربع وارد کنید",
          path: ["ghCoveredArea"],
        });
      }
      if (
        data.ghGrowingSystems.length === 0 ||
        data.ghGrowingSystems.some((item) => !GH_SYSTEM_SET.has(item))
      ) {
        ctx.addIssue({
          code: "custom",
          message: "حداقل یک سیستم کشت معتبر انتخاب کنید",
          path: ["ghGrowingSystems"],
        });
      }
      if (!data.ghClimate || !GH_CLIMATE_SET.has(data.ghClimate)) {
        ctx.addIssue({
          code: "custom",
          message: "وضعیت کنترل اقلیم را انتخاب کنید",
          path: ["ghClimate"],
        });
      }
      const crops = (data.ghPrimaryCrops ?? "")
        .split(/[،,]/)
        .map((item) => item.trim())
        .filter(Boolean);
      if (crops.length === 0) {
        ctx.addIssue({
          code: "custom",
          message: "حداقل یک گونه برای تولید نشا بنویسید",
          path: ["ghPrimaryCrops"],
        });
      }
      if (!data.ghOffersNursery && !data.ghOffersCapacity && !data.ghOffersSpace) {
        ctx.addIssue({
          code: "custom",
          message: "حداقل یکی از نشای آماده، سفارش تولید نشا یا اجاره فضا را فعال کنید",
          path: ["ghOffersNursery"],
        });
      }
    }

    if (!data.coverageNationwide && data.coverageProvinceIds.length === 0) {
      ctx.addIssue({
        code: "custom",
        message: "محدوده پوشش را انتخاب کنید (سراسر کشور یا حداقل یک استان)",
        path: ["coverageProvinceIds"],
      });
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
  });

export const SERVICE_PROVIDER_APPLY_STEP_FIELDS: Record<
  Exclude<ServiceProviderApplyStepId, "review">,
  (keyof ServiceProviderApplyFormValues)[]
> = {
  intro: ["displayName", "description", "contactPhone"],
  activity: [
    "droneOperationTypes",
    "combineCrops",
    "labTestMenu",
    "droneFleetCount",
    "droneModel",
    "combineFleetCount",
    "combineIncludesOperator",
    "labTurnaroundDays",
    "ghFacilityTypes",
    "ghCoveredArea",
    "ghGrowingSystems",
    "ghClimate",
    "ghPrimaryCrops",
    "ghOffersNursery",
    "ghOffersCapacity",
    "ghOffersSpace",
    "ghPickup",
    "ghDelivery",
    "ghDefaultSubstrate",
    "ghOrderNotes",
    "ghContactHours",
    "coverageProvinceIds",
    "coverageNationwide",
    "yearsOfExperience",
    "coverageNotes",
  ],
  contacts: ["latitude", "longitude", "addressLine"],
  media: [],
  identity: ["nationalId", "referralCode"],
};

export const getServiceProviderApplyStepFields = (
  stepId: ServiceProviderApplyStepId,
): (keyof ServiceProviderApplyFormValues)[] =>
  stepId === "review" ? [] : SERVICE_PROVIDER_APPLY_STEP_FIELDS[stepId];

const isPhoneReady = (phone: string | undefined) => isValidIranPhone(phone ?? "");

const hasServiceCoverage = (values: ServiceProviderApplyFormValues) =>
  Boolean(values.coverageNationwide) || (values.coverageProvinceIds?.length ?? 0) > 0;

export const isServiceProviderApplyStepReady = (
  stepId: ServiceProviderApplyStepId,
  values: ServiceProviderApplyFormValues,
  category: ServiceCategoryPhase0,
) => {
  switch (stepId) {
    case "intro":
      return (
        values.displayName.trim().length >= 3 &&
        (values.description?.trim().length ?? 0) >= 10 &&
        isPhoneReady(values.contactPhone)
      );
    case "activity": {
      if (!hasServiceCoverage(values)) return false;
      if (category === "DRONE") return values.droneOperationTypes.length > 0;
      if (category === "COMBINE") return values.combineCrops.length > 0;
      if (category === "LAB") return values.labTestMenu.length > 0;
      if (category === "GREENHOUSE") {
        const area = Number(values.ghCoveredArea);
        const crops = (values.ghPrimaryCrops ?? "")
          .split(/[،,]/)
          .map((item) => item.trim())
          .filter(Boolean);
        return (
          values.ghFacilityTypes.length > 0 &&
          Number.isFinite(area) &&
          area > 0 &&
          values.ghGrowingSystems.length > 0 &&
          Boolean(values.ghClimate) &&
          crops.length > 0 &&
          (values.ghOffersNursery || values.ghOffersCapacity || values.ghOffersSpace)
        );
      }
      return false;
    }
    case "contacts":
      return values.latitude != null && values.longitude != null;
    case "media":
      return true;
    case "identity":
      return isValidIranianNationalId(values.nationalId.trim());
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
  if (category === "GREENHOUSE") {
    return {
      schemaId: "greenhouse_v1",
      facilityTypes: values.ghFacilityTypes,
      coveredAreaM2: Number(values.ghCoveredArea),
      growingSystems: values.ghGrowingSystems,
      climateControl: values.ghClimate,
      primaryCrops: (values.ghPrimaryCrops ?? "")
        .split(/[،,]/)
        .map((item) => item.trim())
        .filter(Boolean),
      offersNurseryStock: Boolean(values.ghOffersNursery),
      offersProductionCapacity: Boolean(values.ghOffersCapacity),
      offersSpaceRental: Boolean(values.ghOffersSpace),
      pickupAvailable: Boolean(values.ghPickup),
      deliveryAvailable: Boolean(values.ghDelivery),
      defaultSubstrate: GREENHOUSE_SUBSTRATES.includes(
        values.ghDefaultSubstrate as (typeof GREENHOUSE_SUBSTRATES)[number],
      )
        ? values.ghDefaultSubstrate
        : null,
      orderNotes: values.ghOrderNotes?.trim() || null,
      contactHours: values.ghContactHours?.trim() || null,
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

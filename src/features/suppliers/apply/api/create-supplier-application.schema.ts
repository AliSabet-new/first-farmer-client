import { z } from "zod";

import { normalizeIranPhone } from "@/lib/phone";

export const SUPPLIER_APPLY_STEPS = [
  { id: "identity", label: "اطلاعات و موقعیت" },
  { id: "supply", label: "جزئیات تأمین" },
  { id: "documents", label: "مدارک" },
  { id: "review", label: "بازبینی و ارسال" },
] as const;

export type SupplierApplyStepId = (typeof SUPPLIER_APPLY_STEPS)[number]["id"];

export const supplierApplySchema = z.object({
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
        .min(11, "شماره تماس معتبر وارد کنید")
        .max(13, "شماره تماس معتبر وارد کنید"),
    ),
  contactEmail: z.string().email("ایمیل نامعتبر است").optional().or(z.literal("")),
  websiteUrl: z.string().max(512).optional(),
  instagramUrl: z.string().max(512).optional(),
  telegramUrl: z.string().max(512).optional(),
  addressLine: z.string().max(500).optional(),
  latitude: z.number().min(-90).max(90).optional(),
  longitude: z.number().min(-180).max(180).optional(),
  serviceRadiusKm: z.string().optional(),
  operatingHours: z.string().max(500).optional(),
  offeredServices: z.array(z.string().trim().min(1).max(80)).max(20).default([]),
  yearsOfExperience: z.string().optional(),
  licensesNotes: z.string().max(2000).optional(),
  insuranceNotes: z.string().max(2000).optional(),
  equipmentCapabilities: z.array(z.enum(["DRONE", "COMBINE"])).default([]),
  provinceId: z.number().min(1, "استان را انتخاب کنید"),
  cityId: z.number().min(1, "شهر را انتخاب کنید"),
  capacityNotes: z.string().max(2000).optional(),
  coverageNotes: z.string().max(2000).optional(),
  interestTags: z.array(z.string().trim().min(1).max(80)).max(20).default([]),
});

export type SupplierApplyFormValues = z.infer<typeof supplierApplySchema>;

export const SUPPLIER_APPLY_STEP_FIELDS: Record<
  Exclude<SupplierApplyStepId, "documents" | "review">,
  (keyof SupplierApplyFormValues)[]
> = {
  identity: [
    "description",
    "contactPhone",
    "contactEmail",
    "addressLine",
    "provinceId",
    "cityId",
    "latitude",
    "longitude",
  ],
  supply: [
    "capacityNotes",
    "coverageNotes",
    "interestTags",
    "offeredServices",
    "yearsOfExperience",
    "serviceRadiusKm",
    "operatingHours",
    "licensesNotes",
    "insuranceNotes",
    "equipmentCapabilities",
    "websiteUrl",
    "instagramUrl",
    "telegramUrl",
  ],
};

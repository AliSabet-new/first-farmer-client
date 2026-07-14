import { z } from "zod";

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
    .min(10, "شماره تماس معتبر وارد کنید")
    .max(20, "شماره تماس معتبر وارد کنید"),
  provinceId: z.number().min(1, "استان را انتخاب کنید"),
  cityId: z.number().min(1, "شهر را انتخاب کنید"),
  capacityNotes: z.string().max(2000).optional(),
  coverageNotes: z.string().max(2000).optional(),
  interestTagsText: z.string().max(500).optional(),
});

export type SupplierApplyFormValues = z.infer<typeof supplierApplySchema>;

export const SUPPLIER_APPLY_STEP_FIELDS: Record<
  Exclude<SupplierApplyStepId, "documents" | "review">,
  (keyof SupplierApplyFormValues)[]
> = {
  identity: ["description", "contactPhone", "provinceId", "cityId"],
  supply: ["capacityNotes", "coverageNotes", "interestTagsText"],
};

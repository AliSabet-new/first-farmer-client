import type { BusinessChildProfile } from "@/features/businesses/types";
import type { SpecialtyFieldDef, SpecialtyFormStep } from "@/features/trust/trust.types";
import type { SupplierTrustSummary } from "@/features/trust/trust.types";

export type SharedSpecialtyState = {
  about: string;
  mainProducts: string[];
  yearsOfExperience?: number;
  facilityNotes?: string;
};

export const SHARED_SPECIALTY_FIELDS: SpecialtyFieldDef[] = [
  {
    key: "about",
    label: "معرفی تخصصی کسب‌وکار",
    type: "textarea",
    placeholder: "توانایی‌ها، مزیت رقابتی و حوزه تخصصی خود را توضیح دهید",
    helperText: "این متن در تب «درباره ما» نمایش داده می‌شود.",
  },
  {
    key: "mainProducts",
    label: "محصولات اصلی",
    type: "tags",
    placeholder: "مثلاً گندم، جو، کود اوره",
    helperText: "در صورت خالی بودن از محصولات مرحله اول استفاده می‌شود.",
  },
  {
    key: "yearsOfExperience",
    label: "سابقه فعالیت",
    type: "number",
    unit: "سال",
    placeholder: "۵",
  },
  {
    key: "facilityNotes",
    label: "امکانات و زیرساخت",
    type: "textarea",
    placeholder: "انبار، سردخانه، ناوگان حمل، خط بسته‌بندی و...",
    helperText: "اختیاری — به خریداران کمک می‌کند ظرفیت شما را بهتر بشناسند.",
  },
];

export const asStringArray = (value: unknown): string[] => {
  if (!Array.isArray(value)) return [];
  return value.filter((item): item is string => typeof item === "string");
};

export const isSharedFieldFilled = (
  field: SpecialtyFieldDef,
  value: unknown,
): boolean => {
  if (field.type === "tags") return asStringArray(value).length > 0;
  if (field.type === "number") return typeof value === "number" && value > 0;
  if (typeof value === "string") return value.trim().length > 0;
  return false;
};

export const isRoleFieldFilled = (
  field: SpecialtyFieldDef,
  value: unknown,
): boolean => {
  if (Array.isArray(value)) return value.length > 0;
  return value != null && String(value).trim() !== "";
};

export const specialtyDraftKey = (businessId: number, kind?: string) =>
  `supplier-specialty-draft-${businessId}${kind ? `-${kind}` : ""}`;

export type SpecialtyDraft = {
  shared?: SharedSpecialtyState;
  byRole?: Record<string, Record<string, unknown>>;
};

export const readSpecialtyDraft = (
  businessId: number,
  kind?: string,
): SpecialtyDraft | null => {
  if (typeof window === "undefined") return null;
  try {
    const raw = sessionStorage.getItem(specialtyDraftKey(businessId, kind));
    if (!raw) return null;
    return JSON.parse(raw) as SpecialtyDraft;
  } catch {
    return null;
  }
};

export const writeSpecialtyDraft = (
  businessId: number,
  draft: SpecialtyDraft,
  kind?: string,
) => {
  if (typeof window === "undefined") return;
  try {
    sessionStorage.setItem(
      specialtyDraftKey(businessId, kind),
      JSON.stringify(draft),
    );
  } catch {
    // ignore quota errors
  }
};

export const clearSpecialtyDraft = (businessId: number, kind?: string) => {
  if (typeof window === "undefined") return;
  sessionStorage.removeItem(specialtyDraftKey(businessId, kind));
};

export const buildPrefillShared = (
  trust: SupplierTrustSummary | undefined,
  child?: BusinessChildProfile | null,
  draft?: SharedSpecialtyState | null,
): SharedSpecialtyState => {
  const profile = trust?.prefill?.specialtyProfile;
  const base: SharedSpecialtyState = {
    about:
      typeof profile?.shared?.about === "string"
        ? profile.shared.about
        : (child?.description?.trim() || ""),
    mainProducts: asStringArray(profile?.shared?.mainProducts ?? child?.interestTags),
    yearsOfExperience:
      typeof profile?.shared?.yearsOfExperience === "number"
        ? profile.shared.yearsOfExperience
        : (child?.yearsOfExperience ?? undefined),
    facilityNotes:
      typeof profile?.shared?.facilityNotes === "string"
        ? profile.shared.facilityNotes
        : undefined,
  };
  return draft ? { ...base, ...draft } : base;
};

export const buildPrefillByRole = (
  trust: SupplierTrustSummary | undefined,
  roleSteps: SpecialtyFormStep[],
  draft?: Record<string, Record<string, unknown>> | null,
): Record<string, Record<string, unknown>> => {
  const profile = trust?.prefill?.specialtyProfile;
  const nextByRole: Record<string, Record<string, unknown>> = {};
  for (const step of roleSteps) {
    if (!step.role) continue;
    nextByRole[step.role] = {
      ...(profile?.byRole?.[step.role] ?? {}),
      ...(draft?.[step.role] ?? {}),
    };
  }
  return nextByRole;
};

export const computeSpecialtyCompletion = (
  shared: SharedSpecialtyState,
  byRole: Record<string, Record<string, unknown>>,
  roleSteps: SpecialtyFormStep[],
): number => {
  let filled = 0;
  let total = 0;

  for (const field of SHARED_SPECIALTY_FIELDS) {
    total += 1;
    if (isSharedFieldFilled(field, shared[field.key as keyof SharedSpecialtyState])) {
      filled += 1;
    }
  }

  for (const step of roleSteps) {
    if (!step.role) continue;
    for (const field of step.fields) {
      total += 1;
      const value = byRole[step.role]?.[field.key];
      if (isRoleFieldFilled(field, value)) filled += 1;
    }
  }

  return total > 0 ? Math.round((filled / total) * 100) : 0;
};

export const getIncompleteSharedFields = (
  shared: SharedSpecialtyState,
): SpecialtyFieldDef[] =>
  SHARED_SPECIALTY_FIELDS.filter(
    (field) => !isSharedFieldFilled(field, shared[field.key as keyof SharedSpecialtyState]),
  );

export const getIncompleteRoleFields = (
  step: SpecialtyFormStep,
  byRole: Record<string, Record<string, unknown>>,
): SpecialtyFieldDef[] => {
  if (!step.role) return [];
  return step.fields.filter(
    (field) => !isRoleFieldFilled(field, byRole[step.role!]?.[field.key]),
  );
};

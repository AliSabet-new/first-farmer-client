import type { SpecialtyFormStep } from "@/features/trust/trust.types";
import type { ServiceTrustSummary } from "@/features/trust/trust.types";
import { nationalIdLiveMessage } from "@/lib/iran-national-id";

export type ServiceSharedSpecialtyState = {
  about: string;
  licensesNotes: string;
  insuranceNotes: string;
  equipmentNotes: string;
  interestTags: string[];
};

/** Draft persisted while the provider walks the complete wizard. */
export type ServiceSpecialtyDraft = Partial<ServiceSharedSpecialtyState> & {
  nationalId?: string;
  fatherName?: string;
  documentCount?: number;
};

export const SERVICE_SPECIALTY_DRAFT_KEY = "service-specialty-draft";

export const readServiceSpecialtyDraft = (): ServiceSpecialtyDraft | null => {
  if (typeof window === "undefined") return null;
  try {
    const raw = sessionStorage.getItem(SERVICE_SPECIALTY_DRAFT_KEY);
    return raw ? (JSON.parse(raw) as ServiceSpecialtyDraft) : null;
  } catch {
    return null;
  }
};

export const writeServiceSpecialtyDraft = (state: ServiceSpecialtyDraft) => {
  if (typeof window === "undefined") return;
  sessionStorage.setItem(SERVICE_SPECIALTY_DRAFT_KEY, JSON.stringify(state));
  window.dispatchEvent(new Event("service-specialty-draft"));
};

export const clearServiceSpecialtyDraft = () => {
  if (typeof window === "undefined") return;
  sessionStorage.removeItem(SERVICE_SPECIALTY_DRAFT_KEY);
  window.dispatchEvent(new Event("service-specialty-draft"));
};

export const buildServicePrefillShared = (
  trust: ServiceTrustSummary | undefined,
  draft?: ServiceSpecialtyDraft | null,
): ServiceSharedSpecialtyState => {
  const shared = trust?.prefill?.shared ?? {};
  return {
    about:
      draft?.about ?? (typeof shared.about === "string" ? shared.about : ""),
    licensesNotes:
      draft?.licensesNotes ??
      (typeof shared.licensesNotes === "string" ? shared.licensesNotes : ""),
    insuranceNotes:
      draft?.insuranceNotes ??
      (typeof shared.insuranceNotes === "string" ? shared.insuranceNotes : ""),
    equipmentNotes:
      draft?.equipmentNotes ??
      (typeof shared.equipmentNotes === "string" ? shared.equipmentNotes : ""),
    interestTags: Array.isArray(draft?.interestTags)
      ? draft.interestTags
      : Array.isArray(shared.interestTags)
        ? shared.interestTags.filter(
            (item): item is string => typeof item === "string",
          )
        : [],
  };
};

const isFilledText = (value: string, min = 1) => value.trim().length >= min;

const serviceFieldsFilledScore = (shared: ServiceSharedSpecialtyState) => {
  // Weighted like the wizard: about is required; notes are optional boosts.
  let score = 0;
  if (isFilledText(shared.about, 10)) score += 70;
  else if (isFilledText(shared.about, 1)) {
    score += Math.min(60, Math.round((shared.about.trim().length / 10) * 70));
  }
  if (isFilledText(shared.equipmentNotes, 3)) score += 15;
  if (isFilledText(shared.licensesNotes, 3)) score += 15;
  return Math.min(100, score);
};

const identityFilledScore = (nationalId?: string, fatherName?: string) => {
  const id = (nationalId ?? "").trim();
  const father = (fatherName ?? "").trim();
  let score = 0;
  if (id.length > 0 && !nationalIdLiveMessage(id) && id.length === 10)
    score += 60;
  else if (id.length > 0) score += 20;
  if (father.length >= 2) score += 40;
  else if (father.length > 0) score += 10;
  return Math.min(100, score);
};

export type ServiceProfileProgress = {
  percent: number;
  statusLabel: string;
  statusTone: "neutral" | "amber" | "rose" | "emerald";
  serviceReady: boolean;
  identityReady: boolean;
};

/**
 * Overall completion for service-provider profile upgrade.
 * Aligns with wizard stages: خدمات (45%) · هویت (40%) · مدارک (15%).
 */
export const computeServiceProfileProgress = (input: {
  shared: ServiceSharedSpecialtyState;
  nationalId?: string;
  fatherName?: string;
  documentCount?: number;
  reviewStatus?: string | null;
  providerStep?: SpecialtyFormStep;
}): ServiceProfileProgress => {
  const review = input.reviewStatus ?? "NONE";

  if (review === "PENDING") {
    return {
      percent: 100,
      statusLabel: "در حال بررسی ادمین",
      statusTone: "amber",
      serviceReady: true,
      identityReady: true,
    };
  }

  if (review === "APPROVED") {
    return {
      percent: 100,
      statusLabel: "تأیید شده",
      statusTone: "emerald",
      serviceReady: true,
      identityReady: true,
    };
  }

  const serviceScore = serviceFieldsFilledScore(input.shared);
  const identityScore = identityFilledScore(input.nationalId, input.fatherName);
  const docsScore =
    (input.documentCount ?? 0) > 0
      ? 100
      : // documents are optional — count as complete once service+identity are ready
        serviceScore >= 70 && identityScore >= 100
        ? 100
        : 0;

  const percent = Math.round(
    serviceScore * 0.45 + identityScore * 0.4 + docsScore * 0.15,
  );

  const serviceReady = isFilledText(input.shared.about, 10);
  const identityReady = identityScore >= 100;

  let statusLabel = "نیاز به تکمیل";
  let statusTone: ServiceProfileProgress["statusTone"] = "neutral";

  if (review === "REJECTED") {
    statusLabel = "رد شده — اصلاح لازم است";
    statusTone = "rose";
  } else if (review === "CHANGES_REQUESTED") {
    statusLabel = "نیاز به اصلاح";
    statusTone = "rose";
  } else if (serviceReady && identityReady) {
    statusLabel = "آماده ارسال";
    statusTone = "emerald";
  } else if (serviceReady) {
    statusLabel = "احراز هویت تکمیل شده";
    statusTone = "amber";
  } else if (percent > 0) {
    statusLabel = "در حال تکمیل";
    statusTone = "amber";
  }

  return {
    percent: Math.min(100, Math.max(0, percent)),
    statusLabel,
    statusTone,
    serviceReady,
    identityReady,
  };
};

/** @deprecated Prefer computeServiceProfileProgress */
export const computeServiceSpecialtyCompletion = (
  shared: ServiceSharedSpecialtyState,
  providerStep?: SpecialtyFormStep,
) => computeServiceProfileProgress({ shared, providerStep }).percent;

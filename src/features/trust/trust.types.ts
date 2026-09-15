export type SupplierTrustVerificationStatus =
  | "PENDING"
  | "APPROVED"
  | "REJECTED"
  | "CHANGES_REQUESTED";

export type SupplierTrustVerificationKind = "SPECIALTY" | "FEATURED";

export type TrustDocument = {
  path: string;
  originalName?: string;
  mimeType?: string;
  size?: number;
  kind?: string;
  url?: string;
};

export type SupplierTrustVerification = {
  id: number;
  businessId: number;
  userId: number;
  status: SupplierTrustVerificationStatus;
  kind: SupplierTrustVerificationKind;
  targetLevel: number;
  targetLabel?: string | null;
  nationalId?: string | null;
  payload?: Record<string, unknown> | null;
  documents: TrustDocument[];
  videoPath?: string | null;
  videoUrl?: string | null;
  rejectReason?: string | null;
  reviewedAt?: string | null;
  reviewedBy?: number | null;
  createdAt: string;
  updatedAt?: string;
  businessName?: string | null;
  currentTrustLevel?: number | null;
  currentTrustScore?: number | null;
  userPhone?: string | null;
  userName?: string | null;
  userFirstName?: string | null;
  userLastName?: string | null;
};

export type TrustNextStep = {
  kind: SupplierTrustVerificationKind | null;
  action: "SUBMIT" | "WAIT" | "DONE";
  label: string;
};

export type SpecialtyFieldOption = { value: string; label: string };

export type SpecialtyFieldDef = {
  key: string;
  label: string;
  type: "text" | "textarea" | "number" | "tags" | "select" | "multi_select";
  required?: boolean;
  helperText?: string;
  placeholder?: string;
  maxLength?: number;
  min?: number;
  max?: number;
  unit?: string;
  options?: SpecialtyFieldOption[];
};

export type SpecialtyStepKind =
  | "intro"
  | "shared"
  | "role"
  | "identity"
  | "media"
  | "documents"
  | "review";

export type SpecialtyFormStep = {
  id: string;
  kind: SpecialtyStepKind;
  title: string;
  description: string;
  role?: string;
  fields: SpecialtyFieldDef[];
  uploads?: {
    gallery?: { maxCount: number; accept: string; label: string; helperText: string };
    logo?: { maxCount: number; accept: string; label: string; helperText: string };
    cover?: { maxCount: number; accept: string; label: string; helperText: string };
    video?: {
      label: string;
      helperText: string;
      channel: "general";
      initPath: string;
      fieldName: "videoPublicId";
    };
    documents?: {
      maxCount: number;
      accept: string;
      label: string;
      helperText: string;
      fieldName: "documents";
      kindsFieldName: "documentKinds";
      suggestedKinds: SpecialtyFieldOption[];
    };
  };
};

export type DocumentsPolicy = "none" | "optional" | "required";

export type SpecialtyFormBlueprint = {
  version: number;
  title: string;
  subtitle: string;
  roles: string[];
  documentsPolicy?: DocumentsPolicy;
  steps: SpecialtyFormStep[];
  submit: { method: string; pathHint: string; contentType: string };
};

export type SupplierTrustSummary = {
  trustLevel: number;
  trustLabel: string;
  trustScore?: number | null;
  specialtyReviewStatus: string;
  specialtyRejectReason?: string | null;
  specialtyCompletedAt?: string | null;
  supplierRoles?: string[];
  specialtyForm?: SpecialtyFormBlueprint;
  prefill?: {
    specialtyProfile?: {
      shared?: Record<string, unknown>;
      byRole?: Record<string, Record<string, unknown>>;
    };
    offeredServices?: string[];
  };
  specialty: SupplierTrustVerification | null;
  identity: SupplierTrustVerification | null;
  featured: SupplierTrustVerification | null;
  nextStep: TrustNextStep;
};

export const TRUST_LEVEL = {
  BASE: 1,
  VERIFIED: 2,
  FEATURED: 3,
} as const;

export const TRUST_LEVEL_LABELS: Record<number, string> = {
  1: "تأمین‌کننده بدون نشان",
  2: "تأمین‌کننده تأییدشده",
  3: "تأمین‌کننده منتخب اول کشاورز",
};

export const TRUST_LEVEL_SHORT: Record<number, string> = {
  1: "بدون نشان",
  2: "تأییدشده",
  3: "منتخب",
};

export const TRUST_LEVEL_BENEFITS: Record<number, string[]> = {
  1: ["ثبت محصول نامحدود", "پروفایل تأمین‌کننده", "بدون نشان اعتبار"],
  2: [
    "نشان سبز تأیید",
    "نمایش در لیست تأمین‌کنندگان تأییدشده",
    "اولویت بالاتر از کاربران عادی",
  ],
  3: [
    "نشان طلایی منتخب اول کشاورز",
    "اولویت بالاتر نمایش در فهرست‌ها",
    "اختصاص توسط تیم اول کشاورز",
  ],
};

export const TRUST_KIND_LABELS: Record<SupplierTrustVerificationKind, string> = {
  SPECIALTY: "تأیید مدارک (نشان سبز)",
  FEATURED: "ارزیابی منتخب (نشان طلایی)",
};

export const SUPPLIER_TRUST_STATUS_LABELS: Record<SupplierTrustVerificationStatus, string> = {
  PENDING: "در انتظار بررسی",
  APPROVED: "تأیید شده",
  REJECTED: "رد شده",
  CHANGES_REQUESTED: "نیاز به اصلاح",
};

export type ServiceTrustVerification = {
  id: number;
  serviceProfileId: number;
  userId: number;
  status: SupplierTrustVerificationStatus;
  kind: "SPECIALTY";
  targetLevel: number;
  targetLabel?: string | null;
  nationalId?: string | null;
  payload?: Record<string, unknown> | null;
  documents: TrustDocument[];
  videoPath?: string | null;
  videoUrl?: string | null;
  rejectReason?: string | null;
  reviewedAt?: string | null;
  reviewedBy?: number | null;
  createdAt: string;
  updatedAt?: string;
  serviceName?: string | null;
  currentTrustLevel?: number | null;
  userPhone?: string | null;
  userName?: string | null;
};

export type ServiceSpecialtyFormBlueprint = {
  version: number;
  domain: "SERVICE_PROVIDER";
  title: string;
  subtitle: string;
  categories: string[];
  categoryMeta?: Array<{ id: string; labelFa: string }>;
  steps: SpecialtyFormStep[];
  submit: { method: string; pathHint: string; contentType: string };
};

export type ServiceTrustSummary = {
  trustLevel: number;
  trustLabel: string;
  specialtyReviewStatus: string;
  specialtyRejectReason?: string | null;
  specialtyCompletedAt?: string | null;
  domain: "SERVICE_PROVIDER";
  specialtyForm?: ServiceSpecialtyFormBlueprint;
  prefill?: {
    domain?: "SERVICE_PROVIDER";
    categories?: string[];
    shared?: Record<string, unknown>;
  };
  specialty: ServiceTrustVerification | null;
  nextStep: { action: "SUBMIT" | "WAIT" | "DONE"; label: string };
};

export const SERVICE_TRUST_LEVEL_LABELS: Record<number, string> = {
  1: "خدمات‌دهنده بدون نشان",
  2: "خدمات‌دهنده تأییدشده",
};

export const SERVICE_TRUST_LEVEL_BENEFITS: Record<number, string[]> = {
  1: ["پروفایل عمومی", "بدون نشان اعتبار"],
  2: [
    "نشان تأیید",
    "دسترسی به درخواست‌های خدمات عمومی",
    "ارسال پیشنهاد و پذیرش کار",
  ],
};

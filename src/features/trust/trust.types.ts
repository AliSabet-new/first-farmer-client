export type SupplierTrustVerificationStatus =
  | "PENDING"
  | "APPROVED"
  | "REJECTED"
  | "CHANGES_REQUESTED";

export type SupplierTrustVerificationKind = "SPECIALTY" | "IDENTITY" | "FEATURED";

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

export type SupplierTrustSummary = {
  trustLevel: number;
  trustLabel: string;
  specialtyReviewStatus: string;
  specialtyRejectReason?: string | null;
  specialtyCompletedAt?: string | null;
  specialty: SupplierTrustVerification | null;
  identity: SupplierTrustVerification | null;
  featured: SupplierTrustVerification | null;
  nextStep: TrustNextStep;
};

/** @deprecated */
export type IdentityVerificationStatus = SupplierTrustVerificationStatus;
/** @deprecated */
export type IdentityDocument = TrustDocument;
/** @deprecated */
export type IdentityVerification = SupplierTrustVerification & {
  notes?: string | null;
  userTrustLevel?: number;
  userAvatar?: string | null;
};

export const TRUST_LEVEL = {
  BASE: 1,
  VERIFIED: 2,
  ACTIVE: 3,
  FEATURED: 4,
} as const;

export const TRUST_LEVEL_LABELS: Record<number, string> = {
  1: "تأمین‌کننده محصولات",
  2: "تأمین‌کننده تأییدشده",
  3: "تأمین‌کننده فعال",
  4: "تأمین‌کننده منتخب اول کشاورز",
};

export const TRUST_LEVEL_SHORT: Record<number, string> = {
  1: "پایه",
  2: "تأییدشده",
  3: "فعال",
  4: "منتخب",
};

export const TRUST_LEVEL_BENEFITS: Record<number, string[]> = {
  1: ["ثبت محصول نامحدود", "پروفایل تأمین‌کننده", "بدون نشان اعتبار"],
  2: [
    "نشان سبز تأیید",
    "تا ۱۰ درخواست تأمین در روز",
    "نمایش در لیست تأمین‌کنندگان",
    "اولویت بالاتر از کاربران عادی",
  ],
  3: [
    "نشان آبی تأمین‌کننده فعال",
    "درخواست تأمین نامحدود",
    "اولویت بالاتر در جستجو",
    "دسترسی به امکانات حرفه‌ای",
  ],
  4: [
    "نشان طلایی منتخب اول کشاورز",
    "بالاترین اولویت نمایش و پیشنهاد",
    "حضور در بخش منتخب",
    "کمپین‌های تبلیغاتی",
  ],
};

export const TRUST_KIND_LABELS: Record<SupplierTrustVerificationKind, string> = {
  SPECIALTY: "تکمیل پروفایل تخصصی",
  IDENTITY: "احراز هویت پیشرفته",
  FEATURED: "ارزیابی منتخب",
};

export const SUPPLIER_TRUST_STATUS_LABELS: Record<SupplierTrustVerificationStatus, string> = {
  PENDING: "در انتظار بررسی",
  APPROVED: "تأیید شده",
  REJECTED: "رد شده",
  CHANGES_REQUESTED: "نیاز به اصلاح",
};

/** @deprecated */
export const IDENTITY_STATUS_LABELS = SUPPLIER_TRUST_STATUS_LABELS;

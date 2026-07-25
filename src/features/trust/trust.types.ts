export type SupplierTrustVerificationStatus =
  | "PENDING"
  | "APPROVED"
  | "REJECTED"
  | "CHANGES_REQUESTED";

export type IdentityVerificationStatus = SupplierTrustVerificationStatus;

export type TrustDocument = {
  path: string;
  originalName?: string;
  mimeType?: string;
  size?: number;
  url?: string;
};

/** @deprecated alias — prefer TrustDocument */
export type IdentityDocument = TrustDocument;

export type SupplierTrustVerification = {
  id: number;
  businessId: number;
  userId: number;
  status: SupplierTrustVerificationStatus;
  targetLevel: number;
  nationalId?: string | null;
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

/** @deprecated alias for older admin imports */
export type IdentityVerification = SupplierTrustVerification & {
  notes?: string | null;
  userTrustLevel?: number;
  userAvatar?: string | null;
};

export const TRUST_LEVEL_LABELS: Record<number, string> = {
  1: "سطح ۱ — تأمین‌کننده تأییدشده",
  2: "سطح ۲ — هویت تأییدشده",
  3: "سطح ۳",
};

export const SUPPLIER_TRUST_STATUS_LABELS: Record<SupplierTrustVerificationStatus, string> = {
  PENDING: "در انتظار بررسی",
  APPROVED: "تأیید شده",
  REJECTED: "رد شده",
  CHANGES_REQUESTED: "نیاز به اصلاح",
};

/** @deprecated alias */
export const IDENTITY_STATUS_LABELS = SUPPLIER_TRUST_STATUS_LABELS;

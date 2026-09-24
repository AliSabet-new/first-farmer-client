export const ADMIN_SUPPORT_LOGIN_STORAGE_KEY = "admin-support-login-v1";

export type AdminSupportLoginPayload = {
  userId: number;
  phone: string;
  otpCode: string;
  otpSession: string;
  expiresAt: string;
};

export const saveAdminSupportLogin = (payload: AdminSupportLoginPayload) => {
  if (typeof window === "undefined") return;
  sessionStorage.setItem(ADMIN_SUPPORT_LOGIN_STORAGE_KEY, JSON.stringify(payload));
};

export const readAdminSupportLogin = (): AdminSupportLoginPayload | null => {
  if (typeof window === "undefined") return null;
  const raw = sessionStorage.getItem(ADMIN_SUPPORT_LOGIN_STORAGE_KEY);
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as AdminSupportLoginPayload;
    if (!parsed?.otpSession || !parsed?.phone || !parsed?.otpCode) return null;
    return parsed;
  } catch {
    return null;
  }
};

export const clearAdminSupportLogin = () => {
  if (typeof window === "undefined") return;
  sessionStorage.removeItem(ADMIN_SUPPORT_LOGIN_STORAGE_KEY);
};

import { STORAGE_URL } from "@/constants";

export type ProfileNameFields = {
  firstName?: string | null;
  lastName?: string | null;
  phone?: string | null;
};

/**
 * Build an absolute storage URL for next/image (requires remotePatterns in next.config).
 */
export const resolveStorageUrl = (value?: string | null): string | null => {
  if (!value?.trim()) return null;
  if (value.startsWith("http://") || value.startsWith("https://")) return value;

  const normalized = value
    .trim()
    .replace(/\\/g, "/")
    .replace(/^\.\//, "")
    .replace(/^\/+/, "");

  if (!STORAGE_URL?.trim()) {
    return `/${normalized}`;
  }

  return `${STORAGE_URL.replace(/\/$/, "")}/${normalized}`;
};

export const profileDisplayName = (user?: ProfileNameFields | null): string => {
  if (!user) return "کاربر";
  const fullName = `${user.firstName ?? ""} ${user.lastName ?? ""}`.trim();
  if (fullName) return fullName;
  if (user.phone) return user.phone;
  return "کاربر";
};

export const profileInitials = (user?: ProfileNameFields | null): string => {
  const first = user?.firstName?.trim()?.[0];
  const last = user?.lastName?.trim()?.[0];
  if (first && last) return `${first}${last}`;
  if (first) return first;
  if (user?.phone) return user.phone.slice(-2);
  return "ک";
};

export const formatProfilePhone = (phone?: string | null): string => {
  if (!phone) return "—";
  return phone.replace(/(\d{4})(\d{3})(\d{4})/, "$1 $2 $3");
};

export const isAdminRole = (role?: string | null) =>
  role === "ADMIN" || role === "SUPER_ADMIN";

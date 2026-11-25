import { STORAGE_URL } from "@/constants";
import { isAdminPanelRole } from "@/features/admin/config/admin-permissions";

export type ProfileNameFields = {
  firstName?: string | null;
  lastName?: string | null;
  phone?: string | null;
};

const sameOriginPublicPath = (url: URL) => {
  if (!url.pathname.startsWith("/public/")) return null;
  return `${url.pathname}${url.search}`;
};

const toBrowserSafeUrl = (raw: string) => {
  try {
    const url = new URL(raw);
    const publicPath = sameOriginPublicPath(url);
    if (publicPath) return publicPath;

    // Deterministic — never branch on `typeof window` during render (hydration).
    // Upgrade remote http→https; leave localhost/loopback alone for local API.
    const host = url.hostname.toLowerCase();
    const isLocal =
      host === "localhost" || host === "127.0.0.1" || host === "::1";
    if (url.protocol === "http:" && !isLocal) {
      url.protocol = "https:";
    }

    return url.toString();
  } catch {
    return raw;
  }
};

/**
 * Build a browser-safe media URL. `/public/...` is rewritten to the API
 * (see next.config) so production HTTPS does not hit mixed-content / missing
 * next/image remotePatterns the way localhost does.
 */
export const resolveStorageUrl = (value?: string | null): string | null => {
  if (!value?.trim()) return null;
  if (value.startsWith("blob:") || value.startsWith("data:")) return value;
  if (value.startsWith("http://") || value.startsWith("https://")) {
    return toBrowserSafeUrl(value);
  }

  let normalized = value
    .trim()
    .replace(/\\/g, "/")
    .replace(/^\.\//, "");

  // Absolute FS paths: "C:/app/public/foo.webp" or "/var/app/public/foo.webp"
  const publicIdx = normalized.indexOf("public/");
  if (publicIdx >= 0) {
    normalized = normalized.slice(publicIdx);
  }

  normalized = normalized.replace(/^\/+/, "");

  if (normalized.startsWith("public/")) {
    return `/${normalized}`;
  }

  if (!STORAGE_URL?.trim()) {
    return `/${normalized}`;
  }

  return toBrowserSafeUrl(`${STORAGE_URL.replace(/\/$/, "")}/${normalized}`);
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

/** Any role that may open `/admin` (full + scoped staff). */
export const isAdminRole = (role?: string | null) => isAdminPanelRole(role);

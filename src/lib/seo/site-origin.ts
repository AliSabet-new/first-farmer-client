import { headers } from "next/headers";

import { API_URL, STORAGE_URL } from "@/constants";

export const DEFAULT_SITE_ORIGIN = "https://avalkeshavarz.ir";
export const APP_NAME = "اول‌کشاورز";

/** Sync origin for robots/sitemap (env only — no request headers). */
export function getSiteOriginSync(): string {
  return (
    process.env.NEXT_PUBLIC_APP_URL?.replace(/\/$/, "") ||
    process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "") ||
    DEFAULT_SITE_ORIGIN
  );
}

export async function getAppOrigin(): Promise<string> {
  const fromEnv =
    process.env.NEXT_PUBLIC_APP_URL?.replace(/\/$/, "") ||
    process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "");
  if (fromEnv) return fromEnv;

  try {
    const h = await headers();
    const host = h.get("x-forwarded-host") ?? h.get("host");
    if (host) {
      const proto =
        h.get("x-forwarded-proto") ??
        (host.includes("localhost") || host.startsWith("127.") ? "http" : "https");
      return `${proto}://${host}`;
    }
  } catch {
    // headers() unavailable outside a request
  }

  return DEFAULT_SITE_ORIGIN;
}

export async function getApiBase(origin?: string): Promise<string> {
  const resolvedOrigin = origin ?? (await getAppOrigin());
  const configured =
    process.env.API_SERVER_URL?.replace(/\/$/, "") ||
    API_URL?.replace(/\/$/, "") ||
    "/api/v1";

  if (configured.startsWith("http://") || configured.startsWith("https://")) {
    return configured;
  }

  const path = configured.startsWith("/") ? configured : `/${configured}`;
  return `${resolvedOrigin}${path}`;
}

/** Ensure OG / sitemap media URLs are absolute. */
export function toAbsoluteMediaUrl(
  value: string | null | undefined,
  origin: string,
): string | null {
  if (!value?.trim()) return null;

  let resolved = value.trim().replace(/\\/g, "/").replace(/^\.\//, "");
  if (resolved.startsWith("http://") || resolved.startsWith("https://")) {
    return resolved;
  }
  if (resolved.startsWith("//")) return `https:${resolved}`;

  const publicIdx = resolved.indexOf("public/");
  if (publicIdx >= 0) resolved = resolved.slice(publicIdx);
  resolved = resolved.replace(/^\/+/, "");

  if (STORAGE_URL?.startsWith("http")) {
    return `${STORAGE_URL.replace(/\/$/, "")}/${resolved}`;
  }

  return `${origin}/${resolved}`;
}

export function truncateText(value: string, max: number): string {
  const trimmed = value.trim().replace(/\s+/g, " ");
  if (trimmed.length <= max) return trimmed;
  return `${trimmed.slice(0, max - 1).trimEnd()}…`;
}

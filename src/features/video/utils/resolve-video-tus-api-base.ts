import { API_URL, STORAGE_URL } from "@/constants";

/**
 * Base URL for TUS chunk uploads (`/videos/tus/:token`).
 *
 * JSON API calls should stay on same-origin `/api/v1` (cookies + refresh).
 * Large PATCH bodies through the Next.js rewrite often return 502, so in the
 * browser we prefer the direct API origin from `NEXT_PUBLIC_STORAGE_URL`.
 */
export const resolveVideoTusApiBase = (): string => {
  if (typeof window === "undefined") {
    const configured =
      process.env.API_SERVER_URL?.replace(/\/$/, "") ??
      API_URL?.replace(/\/$/, "") ??
      "";
    if (configured.startsWith("http")) return configured;
    return configured;
  }

  const directOrigin = STORAGE_URL?.replace(/\/$/, "");
  if (directOrigin?.startsWith("http")) {
    return `${directOrigin}/api/v1`;
  }

  const publicApi = API_URL?.replace(/\/$/, "") || "/api/v1";
  if (publicApi.startsWith("http")) return publicApi;
  return `${window.location.origin}${publicApi.startsWith("/") ? publicApi : `/${publicApi}`}`;
};

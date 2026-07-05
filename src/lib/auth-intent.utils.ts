export const AUTH_BACKLINK_PARAM = "backlink";
/** Forwarded to server through login → verify (server validates on verify). */
export const AUTH_INTENT_PARAM = "intent";

const BLOCKED = ["/auth/signin", "/auth/verify"];

export const sanitizeReturnPath = (raw?: string | null): string | null => {
  const path = raw?.trim();
  if (!path?.startsWith("/") || path.startsWith("//") || path.includes("://")) {
    return null;
  }

  if (BLOCKED.some((blockedPath) => path.startsWith(blockedPath))) {
    return null;
  }

  return path;
};

export const withReturnQuery = (
  route: "/auth/signin" | "/auth/verify",
  rawReturnPath?: string | null,
): string => {
  const returnPath = sanitizeReturnPath(rawReturnPath);
  if (!returnPath) return route;
  return `${route}?${AUTH_BACKLINK_PARAM}=${encodeURIComponent(returnPath)}`;
};


export const AUTH_BACKLINK_PARAM = "backlink";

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


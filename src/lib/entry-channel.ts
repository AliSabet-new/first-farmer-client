export type EntryChannel = "app" | "web";

export const ENTRY_CHANNEL_COOKIE = "ff_entry_channel";

const normalizePath = (pathname: string | null | undefined) => {
  if (!pathname) return "/";
  return pathname.split("?")[0].replace(/\/$/, "") || "/";
};

/** Native/mobile shell home and any `/mobile/*` path. */
export const isMobileAppEntryPath = (pathname: string | null | undefined) => {
  const path = normalizePath(pathname);
  return path === "/mobile" || path.startsWith("/mobile/");
};

const readCookie = (name: string) => {
  if (typeof document === "undefined") return null;
  const parts = document.cookie.split(";");
  for (const part of parts) {
    const trimmed = part.trim();
    if (!trimmed.startsWith(`${name}=`)) continue;
    return decodeURIComponent(trimmed.slice(name.length + 1));
  }
  return null;
};

/** Session cookie: no Max-Age/Expires, so it is cleared when the app or browser closes. */
export const writeEntryChannelCookie = (channel: EntryChannel) => {
  if (typeof document === "undefined") return;
  const secure = window.location.protocol === "https:" ? "; Secure" : "";
  document.cookie = `${ENTRY_CHANNEL_COOKIE}=${channel}; Path=/; SameSite=Lax${secure}`;
};

export const readEntryChannelCookie = (): EntryChannel | null => {
  const value = readCookie(ENTRY_CHANNEL_COOKIE);
  if (value === "app" || value === "web") return value;
  return null;
};

/**
 * `/mobile` is the mobile-app entry. The first other path is web.
 * Visiting `/mobile` later upgrades the session cookie to app.
 */
export function captureEntryChannel(pathname: string | null | undefined): EntryChannel {
  if (typeof window === "undefined") {
    return isMobileAppEntryPath(pathname) ? "app" : "web";
  }

  if (isMobileAppEntryPath(pathname)) {
    writeEntryChannelCookie("app");
    return "app";
  }

  const stored = readEntryChannelCookie();
  if (stored) return stored;

  writeEntryChannelCookie("web");
  return "web";
}

export function readEntryChannel(pathname?: string | null): EntryChannel {
  if (typeof window === "undefined") {
    return isMobileAppEntryPath(pathname) ? "app" : "web";
  }
  return captureEntryChannel(pathname ?? window.location.pathname);
}

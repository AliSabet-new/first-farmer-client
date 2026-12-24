export type EntryChannel = "app" | "web";

const ENTRY_CHANNEL_STORAGE_KEY = "ff_entry_channel";
const INSTALL_POPUP_DISMISS_KEY = "ff_install_app_dismissed";

const normalizePath = (pathname: string | null | undefined) => {
  if (!pathname) return "/";
  return pathname.split("?")[0].replace(/\/$/, "") || "/";
};

/** Native/mobile shell home and any `/mobile/*` path. */
export const isMobileAppEntryPath = (pathname: string | null | undefined) => {
  const path = normalizePath(pathname);
  return path === "/mobile" || path.startsWith("/mobile/");
};

function readStoredChannel(): EntryChannel | null {
  try {
    const value = sessionStorage.getItem(ENTRY_CHANNEL_STORAGE_KEY);
    if (value === "app" || value === "web") return value;
  } catch {
    /* private mode / blocked storage */
  }
  return null;
}

function writeStoredChannel(channel: EntryChannel) {
  try {
    sessionStorage.setItem(ENTRY_CHANNEL_STORAGE_KEY, channel);
  } catch {
    /* ignore */
  }
}

/**
 * `/mobile` is the mobile-app entry. The first other path is web.
 * Visiting `/mobile` later upgrades the session to app.
 */
export function captureEntryChannel(pathname: string | null | undefined): EntryChannel {
  if (typeof window === "undefined") {
    return isMobileAppEntryPath(pathname) ? "app" : "web";
  }

  if (isMobileAppEntryPath(pathname)) {
    writeStoredChannel("app");
    return "app";
  }

  const stored = readStoredChannel();
  if (stored) return stored;

  writeStoredChannel("web");
  return "web";
}

export function readEntryChannel(pathname?: string | null): EntryChannel {
  if (typeof window === "undefined") {
    return isMobileAppEntryPath(pathname) ? "app" : "web";
  }
  return captureEntryChannel(pathname ?? window.location.pathname);
}

export function isInstallPopupDismissed() {
  try {
    return sessionStorage.getItem(INSTALL_POPUP_DISMISS_KEY) === "1";
  } catch {
    return false;
  }
}

export function dismissInstallPopup() {
  try {
    sessionStorage.setItem(INSTALL_POPUP_DISMISS_KEY, "1");
  } catch {
    /* ignore */
  }
}

export function shouldHideInstallPopup(pathname: string | null | undefined) {
  const path = normalizePath(pathname);
  if (isMobileAppEntryPath(path)) return true;
  if (path === "/download" || path.startsWith("/download/")) return true;
  if (path === "/admin" || path.startsWith("/admin/")) return true;
  return false;
}

const APP_SHELL_STORAGE_KEY = "ff_app_shell";
const DESKTOP_MIN_WIDTH_PX = 1024;

type AppShellKind = "twa" | "pwa";

function readStoredShell(): AppShellKind | null {
  try {
    const value = sessionStorage.getItem(APP_SHELL_STORAGE_KEY);
    if (value === "twa" || value === "pwa") return value;
  } catch {
    /* private mode / blocked storage */
  }
  return null;
}

function writeStoredShell(kind: AppShellKind) {
  try {
    sessionStorage.setItem(APP_SHELL_STORAGE_KEY, kind);
  } catch {
    /* ignore */
  }
}

/** Persist TWA / install hints so later navigations stay in app-shell mode. */
export function captureAppShellHint() {
  if (typeof window === "undefined") return;

  const params = new URLSearchParams(window.location.search);
  const source = (params.get("source") ?? params.get("utm_source") ?? "")
    .trim()
    .toLowerCase();

  if (
    source === "twa" ||
    source === "android-app" ||
    source === "android" ||
    source === "pwa"
  ) {
    writeStoredShell(source === "pwa" ? "pwa" : "twa");
    return;
  }

  if (document.referrer.startsWith("android-app://")) {
    writeStoredShell("twa");
  }
}

export function isStandaloneDisplayMode() {
  if (typeof window === "undefined") return false;

  const standaloneMedia =
    window.matchMedia("(display-mode: standalone)").matches ||
    window.matchMedia("(display-mode: fullscreen)").matches ||
    window.matchMedia("(display-mode: minimal-ui)").matches;

  const iosStandalone =
    (window.navigator as Navigator & { standalone?: boolean }).standalone ===
    true;

  return standaloneMedia || iosStandalone;
}

export function isAppShellSurface() {
  if (typeof window === "undefined") return false;

  captureAppShellHint();

  if (readStoredShell() != null) return true;
  if (isStandaloneDisplayMode()) {
    writeStoredShell("pwa");
    return true;
  }
  if (document.referrer.startsWith("android-app://")) {
    writeStoredShell("twa");
    return true;
  }

  return false;
}

export function isDesktopViewport(minWidthPx = DESKTOP_MIN_WIDTH_PX) {
  if (typeof window === "undefined") return false;
  return window.matchMedia(`(min-width: ${minWidthPx}px)`).matches;
}

/** Trust seals: desktop browser tab only — never PWA / TWA / narrow viewports. */
export function shouldShowDesktopTrustSeals() {
  return isDesktopViewport() && !isAppShellSurface();
}

export const TRUST_SEALS_DESKTOP_MQ = `(min-width: ${DESKTOP_MIN_WIDTH_PX}px)`;

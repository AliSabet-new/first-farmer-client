const TARGET_QUERY_PARAM = "target";
const TARGET_STORAGE_KEY = "ff_market_target";
const MAX_TARGET_LENGTH = 128;

function normalizeTarget(value: string | null): string | null {
  const target = value?.trim();
  if (!target || target.length > MAX_TARGET_LENGTH || /[\u0000-\u001f\u007f]/.test(target)) {
    return null;
  }
  return target;
}

function readStoredTarget(): string | null {
  try {
    return normalizeTarget(window.localStorage.getItem(TARGET_STORAGE_KEY));
  } catch {
    return null;
  }
}

export function readTargetQueryParam(): string | null {
  if (typeof window === "undefined") return null;
  const urlTarget = normalizeTarget(new URL(window.location.href).searchParams.get(TARGET_QUERY_PARAM));
  return urlTarget ?? readStoredTarget();
}

function storeTarget(target: string): void {
  try {
    window.localStorage.setItem(TARGET_STORAGE_KEY, target);
  } catch {
    // Keep URL propagation working when browser storage is unavailable.
  }
}

/**
 * Persist an incoming target and restore it to the current URL after navigation.
 * A target supplied by a new entry URL replaces the previously stored value.
 */
export function syncTargetQueryParam(): void {
  if (typeof window === "undefined") return;

  const url = new URL(window.location.href);
  const currentTarget = normalizeTarget(url.searchParams.get(TARGET_QUERY_PARAM));

  if (currentTarget) {
    storeTarget(currentTarget);
    return;
  }

  const storedTarget = readStoredTarget();
  if (!storedTarget) return;

  url.searchParams.set(TARGET_QUERY_PARAM, storedTarget);
  window.history.replaceState(
    window.history.state,
    "",
    `${url.pathname}${url.search}${url.hash}`,
  );
}

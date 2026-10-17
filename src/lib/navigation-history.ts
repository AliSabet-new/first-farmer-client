const STACK_KEY = "ff_nav_stack_v3";
const BACK_FLAG_KEY = "ff_nav_back_pending_v3";
const MAX_STACK = 100;

export type NavRouter = {
  push: (href: string) => void;
  replace: (href: string) => void;
};

const canUseStorage = () => typeof window !== "undefined";

const purgeLegacyNavKeys = () => {
  if (!canUseStorage()) return;
  try {
    for (const key of [
      "ff_nav_stack_v1",
      "ff_nav_back_pending_v1",
      "ff_nav_stack_v2",
      "ff_nav_back_pending_v2",
    ]) {
      localStorage.removeItem(key);
      sessionStorage.removeItem(key);
    }
  } catch {
    /* ignore */
  }
};

let didPurgeLegacy = false;
const ensureLegacyPurged = () => {
  if (didPurgeLegacy || !canUseStorage()) return;
  didPurgeLegacy = true;
  purgeLegacyNavKeys();
};

/** Normalize path so `/a/` and `/a` match. */
export const normalizeNavigationEntry = (entry: string): string => {
  if (!entry) return "/";
  try {
    const url = new URL(entry, "http://local.invalid");
    let path = url.pathname.replace(/\/+$/, "");
    if (!path) path = "/";
    return `${path}${url.search}`;
  } catch {
    const [pathPart, queryPart] = entry.split("?");
    let path = (pathPart || "/").replace(/\/+$/, "");
    if (!path) path = "/";
    return queryPart != null && queryPart !== "" ? `${path}?${queryPart}` : path;
  }
};

const readStack = (): string[] => {
  if (!canUseStorage()) return [];
  ensureLegacyPurged();
  try {
    const raw = localStorage.getItem(STACK_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter((item): item is string => typeof item === "string")
      .map(normalizeNavigationEntry);
  } catch {
    return [];
  }
};

const writeStack = (stack: string[]) => {
  if (!canUseStorage()) return;
  try {
    localStorage.setItem(STACK_KEY, JSON.stringify(stack.slice(-MAX_STACK)));
  } catch {
    /* ignore */
  }
};

const setBackPending = (value: boolean) => {
  if (!canUseStorage()) return;
  try {
    if (value) localStorage.setItem(BACK_FLAG_KEY, "1");
    else localStorage.removeItem(BACK_FLAG_KEY);
  } catch {
    /* ignore */
  }
};

const isBackPending = () => {
  if (!canUseStorage()) return false;
  try {
    return localStorage.getItem(BACK_FLAG_KEY) === "1";
  } catch {
    return false;
  }
};

/** Current location key: pathname + search (no hash). */
export const getNavigationEntry = (
  pathname?: string,
  search?: string,
): string => {
  if (typeof window === "undefined") {
    return normalizeNavigationEntry(pathname ?? "/");
  }
  const path = pathname ?? window.location.pathname;
  const query =
    search ??
    (window.location.search
      ? window.location.search.startsWith("?")
        ? window.location.search
        : `?${window.location.search}`
      : "");
  return normalizeNavigationEntry(`${path}${query}`);
};

export const peekNavigationStack = (): string[] => readStack();

export const clearNavigationStack = (): void => {
  writeStack([]);
  setBackPending(false);
};

/**
 * Record a forward navigation (or initial land).
 * If the entry already exists earlier in the stack, truncate to it
 * (prevents manage → edit → push(manage) loops).
 * Query-only changes on the same pathname (tabs / filters) replace the tip
 * instead of growing the stack — so header back leaves the page, not the tab.
 */
export const recordNavigationEntry = (rawEntry: string): void => {
  const entry = normalizeNavigationEntry(rawEntry);
  if (!entry) return;

  if (isBackPending()) {
    setBackPending(false);
    const stack = readStack();
    const idx = stack.lastIndexOf(entry);
    if (idx >= 0) {
      writeStack(stack.slice(0, idx + 1));
      return;
    }
    // Landed somewhere not already in the stack — keep prior steps, set tip.
    // Never re-append a page we just left (avoids manage↔edit growth races).
    if (stack.length === 0) {
      writeStack([entry]);
    } else if (navigationPathOnly(stack[stack.length - 1]!) === navigationPathOnly(entry)) {
      writeStack([...stack.slice(0, -1), entry]);
    } else if (stack[stack.length - 1] !== entry) {
      writeStack([...stack, entry]);
    }
    return;
  }

  const stack = readStack();
  const existingIdx = stack.lastIndexOf(entry);
  if (existingIdx >= 0) {
    // Revisited an earlier step — clip the stack (no duplicates / loops).
    writeStack(stack.slice(0, existingIdx + 1));
    return;
  }

  const tip = stack[stack.length - 1];
  if (tip === entry) return;
  // Same route, different query (tab/filter) — update tip, don't push.
  if (tip && navigationPathOnly(tip) === navigationPathOnly(entry)) {
    writeStack([...stack.slice(0, -1), entry]);
    return;
  }

  stack.push(entry);
  writeStack(stack);
};

/** Sync stack after browser back/forward (popstate). */
export const syncNavigationStackToEntry = (rawEntry: string): void => {
  const entry = normalizeNavigationEntry(rawEntry);
  const stack = readStack();
  const idx = stack.lastIndexOf(entry);
  if (idx >= 0) {
    writeStack(stack.slice(0, idx + 1));
    return;
  }
  writeStack([...stack, entry]);
};

/**
 * Header / chrome back: pop current, go to previous tracked step.
 * Uses `replace` so browser history does not re-stack the loop.
 * Also skips stale child routes left under the page we are leaving
 * (e.g. manage → edit → push(manage) corruption → manage↔edit loop).
 */
export const navigateInAppBack = (
  router: NavRouter,
  fallbackHref: string,
  currentEntry?: string,
): void => {
  const current = normalizeNavigationEntry(
    currentEntry ?? getNavigationEntry(),
  );
  const stack = readStack();

  const popCurrentAndStaleChildren = () => {
    while (stack.length > 0 && stack[stack.length - 1] === current) {
      stack.pop();
    }
    while (
      stack.length > 0 &&
      stack[stack.length - 1] !== current &&
      isPathUnder(current, stack[stack.length - 1])
    ) {
      stack.pop();
    }
    while (stack.length > 0 && stack[stack.length - 1] === current) {
      stack.pop();
    }
  };

  popCurrentAndStaleChildren();

  // Drop leftover tab/filter variants of the page we are leaving
  // (legacy stacks recorded before query-only tip replacement).
  const currentPath = navigationPathOnly(current);
  while (
    stack.length > 0 &&
    navigationPathOnly(stack[stack.length - 1]!) === currentPath
  ) {
    stack.pop();
  }

  let target = popSkippedBackTargets(stack, current);
  writeStack(stack);

  const fallback = normalizeNavigationEntry(fallbackHref || "/");
  if (!target || target === current) {
    target = fallback;
  }

  if (shouldSkipBackNavigation(current, target)) {
    target = fallback;
  }

  if (!target || target === current) {
    setBackPending(false);
    return;
  }

  setBackPending(true);
  router.replace(target);
};

export const canNavigateBackInApp = (): boolean => {
  if (!canUseStorage()) return false;
  const stack = readStack();
  const current = getNavigationEntry();
  const withoutCurrent = [...stack];
  while (
    withoutCurrent.length > 0 &&
    withoutCurrent[withoutCurrent.length - 1] === current
  ) {
    withoutCurrent.pop();
  }
  while (
    withoutCurrent.length > 0 &&
    withoutCurrent[withoutCurrent.length - 1] !== current &&
    isPathUnder(current, withoutCurrent[withoutCurrent.length - 1]!)
  ) {
    withoutCurrent.pop();
  }
  while (
    withoutCurrent.length > 0 &&
    withoutCurrent[withoutCurrent.length - 1] === current
  ) {
    withoutCurrent.pop();
  }
  const currentPath = navigationPathOnly(current);
  while (
    withoutCurrent.length > 0 &&
    navigationPathOnly(withoutCurrent[withoutCurrent.length - 1]!) === currentPath
  ) {
    withoutCurrent.pop();
  }
  popSkippedBackTargets(withoutCurrent, current);
  return withoutCurrent.length > 0;
};

export const isPathUnder = (parentPath: string, childPath: string): boolean => {
  if (!parentPath || !childPath) return false;
  const parent = parentPath.replace(/\/$/, "") || "/";
  const child = childPath.replace(/\/$/, "") || "/";
  if (child === parent) return true;
  return child.startsWith(`${parent}/`);
};

const navigationPathOnly = (entry: string): string => {
  const path = entry.split("?")[0] ?? entry;
  const normalized = path.replace(/\/+$/, "");
  return normalized || "/";
};

const SUPPLIER_APPLY_PATH = /^\/suppliers\/apply/;
const PROFILE_BUSINESS_HUB_PATH = /^\/profile\/business$/;
const ORDERS_LIST_PATH = /^\/profile\/orders$/;
const PROFILE_HOME_PATH = /^\/profile$/;

/** Back from business hub must not re-enter the supplier apply wizard. */
const shouldSkipBackNavigation = (from: string, to: string): boolean => {
  const fromPath = navigationPathOnly(from);
  const toPath = navigationPathOnly(to);
  if (ORDERS_LIST_PATH.test(fromPath) && PROFILE_HOME_PATH.test(toPath)) {
    return true;
  }
  return (
    PROFILE_BUSINESS_HUB_PATH.test(fromPath) && SUPPLIER_APPLY_PATH.test(toPath)
  );
};

const popSkippedBackTargets = (
  stack: string[],
  current: string,
): string | undefined => {
  let target = stack[stack.length - 1];
  while (target && shouldSkipBackNavigation(current, target)) {
    stack.pop();
    target = stack[stack.length - 1];
  }
  return target;
};

/**
 * Leave a multi-step flow without `push` duplicates.
 * Replaces to `href` and strips apply-flow entries from the tracked stack.
 */
export const navigateReplaceTo = (
  router: NavRouter,
  href: string,
  options?: { dropPathPattern?: RegExp },
): void => {
  const target = normalizeNavigationEntry(href);
  const current = normalizeNavigationEntry(getNavigationEntry());
  const stack = readStack();
  const dropPattern = options?.dropPathPattern ?? SUPPLIER_APPLY_PATH;

  while (stack.length > 0 && stack[stack.length - 1] === current) {
    stack.pop();
  }
  while (
    stack.length > 0 &&
    dropPattern.test(navigationPathOnly(stack[stack.length - 1]!))
  ) {
    stack.pop();
  }

  const existingIdx = stack.lastIndexOf(target);
  if (existingIdx >= 0) {
    writeStack(stack.slice(0, existingIdx + 1));
  } else {
    writeStack([...stack, target]);
  }

  setBackPending(true);
  router.replace(target);
};

export const resolveBackTarget = (
  _pathname: string,
  _storedPath: string | null,
  fallbackHref: string,
): string => fallbackHref || "/";

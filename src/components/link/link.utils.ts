export const canNavigateBackInApp = (): boolean => {
  if (typeof window === "undefined") {
    return false;
  }

  const historyIndex = window.history.state?.idx;
  if (typeof historyIndex === "number") {
    return historyIndex > 0;
  }

  if (window.history.length <= 1) {
    return false;
  }

  const referrer = document.referrer;
  if (!referrer) {
    return window.history.length > 1;
  }

  try {
    return new URL(referrer).origin === window.location.origin;
  } catch {
    return false;
  }
};

export const resolveBackTarget = (
  pathname: string,
  storedPath: string | null,
  fallbackHref: string,
): string => {
  if (storedPath && storedPath !== pathname) {
    return storedPath;
  }

  return fallbackHref;
};


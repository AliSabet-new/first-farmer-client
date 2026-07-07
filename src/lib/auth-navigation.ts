export const normalizeServerRedirect = (raw?: string | null): string => {
  const path = raw?.trim();
  if (!path) return "/";
  return path.startsWith("/") ? path : `/${path}`;
};

/** Full navigation so Next.js proxy can enforce auth and set sign-in backlink. */
export const navigateToProtectedRoute = (href: string): void => {
  if (typeof window === "undefined") return;
  window.location.assign(normalizeServerRedirect(href));
};

export const navigateAfterAuth = (target: string, replace = true): void => {
  if (typeof window === "undefined") return;
  const href = normalizeServerRedirect(target);
  if (replace) window.location.replace(href);
  else window.location.assign(href);
};

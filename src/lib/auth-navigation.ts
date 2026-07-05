export const normalizeServerRedirect = (raw?: string | null): string => {
  const path = raw?.trim();
  if (!path) return "/";
  return path.startsWith("/") ? path : `/${path}`;
};

export const navigateAfterAuth = (target: string, replace = true): void => {
  if (typeof window === "undefined") return;
  const href = normalizeServerRedirect(target);
  if (replace) window.location.replace(href);
  else window.location.assign(href);
};

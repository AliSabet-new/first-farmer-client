/** Routes where the bottom tab bar should not appear (menu / secondary pages). */
const EXACT_HIDDEN_PATHS = new Set([
  "/notifications",
  "/about",
  "/rules",
  "/hints",
  "/contact",
]);

const PREFIX_HIDDEN_PATHS = ["/hints/"];

const normalizePath = (pathname: string) => {
  const path = pathname.split("?")[0].replace(/\/$/, "");
  return path || "/";
};

export const isMobileTabBarHidden = (pathname: string | null) => {
  if (!pathname) return false;

  const path = normalizePath(pathname);
  if (EXACT_HIDDEN_PATHS.has(path)) return true;

  return PREFIX_HIDDEN_PATHS.some((prefix) => path.startsWith(prefix));
};

/** Home chrome routes: `/` and the cached mobile home at `/mobile`. */
export const isHomeLikePath = (pathname: string | null | undefined) => {
  if (!pathname) return false;
  const path = pathname.split("?")[0].replace(/\/$/, "") || "/";
  return path === "/" || path === "/mobile";
};

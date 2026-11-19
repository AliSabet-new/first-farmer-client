type NetworkConnection = {
  saveData?: boolean;
  effectiveType?: string;
};

const readConnection = (): NetworkConnection | null => {
  if (typeof navigator === "undefined") return null;
  const nav = navigator as Navigator & {
    connection?: NetworkConnection;
    mozConnection?: NetworkConnection;
    webkitConnection?: NetworkConnection;
  };
  return nav.connection ?? nav.mozConnection ?? nav.webkitConnection ?? null;
};

/** Save-Data or 2G / slow-2g — cut speculative work and prefetch. */
export const isConstrainedConnection = () => {
  const connection = readConnection();
  if (!connection) return false;
  if (connection.saveData) return true;
  const type = connection.effectiveType;
  return type === "slow-2g" || type === "2g";
};

/**
 * Single lite-mode flag for landing (client). Same signals as constrained:
 * Save-Data / 2G / slow-2g. Server HTML can also pass Save-Data via headers.
 */
export const getLandingLiteMode = (opts?: { saveDataHeader?: boolean }) => {
  if (opts?.saveDataHeader) return true;
  return isConstrainedConnection();
};

export const shouldPrefetchRoutes = () => !isConstrainedConnection();

export const shouldDeferLandingSecondaryWork = () =>
  isConstrainedConnection();

/** Soft-nav stall → hard reload: shorter on constrained networks. */
export const getNavigationStallMs = () =>
  isConstrainedConnection() ? 4500 : 9000;

export const prefersReducedMotion = () => {
  if (typeof window === "undefined") return false;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
};

import "server-only";

import { fetchLandingBootstrap } from "@/features/home/api/landing-bootstrap.api";

export const loadLandingInitialData = async () => {
  try {
    return await fetchLandingBootstrap();
  } catch {
    return {
      banners: undefined,
      stories: undefined,
      newestSuppliers: undefined,
      popups: undefined,
    };
  }
};

"use client";

import { useProfile } from "@/features/profile/api/use-profile.api";

export const useIsAuthenticated = () => {
  // The access token lives in an httpOnly cookie that JS can't read, so we rely on
  // the profile query (sent with credentials) to determine auth state.
  const { data } = useProfile();

  return Boolean(data?.id);
};

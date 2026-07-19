"use client";

import { useSession } from "@/providers/session-provider";

/**
 * Auth cookies are httpOnly — JS can't read them. Session state comes from
 * cookie presence (SSR + auth events). Profile is only fetched while hasSession.
 */
export const useIsAuthenticated = () => {
  const { hasSession } = useSession();
  return hasSession;
};

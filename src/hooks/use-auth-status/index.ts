"use client";

import { ApiError } from "@/lib/api-client";
import { useIsClient } from "@/lib/use-is-client";
import { useProfile } from "@/features/profile/api/use-profile.api";
import { useSession } from "@/providers/session-provider";

export type AuthStatus = "loading" | "authenticated" | "unauthenticated";

/**
 * Client auth gate for navigation/UI.
 * Trusts the session cookie for navigation; only marks unauthenticated after a
 * definitive 401/403 from /users/profile. Profile loading never blocks tabs.
 */
export const useAuthStatus = (): AuthStatus => {
  const { hasSession } = useSession();
  const isClient = useIsClient();
  const { isFetched, isError, error } = useProfile();

  if (!hasSession) {
    return "unauthenticated";
  }

  // Profile query is client-only; keep markup stable until after hydration.
  if (!isClient) {
    return "authenticated";
  }

  if (
    isFetched &&
    isError &&
    error instanceof ApiError &&
    (error.status === 401 || error.status === 403)
  ) {
    return "unauthenticated";
  }

  return "authenticated";
};

export const useAuthReady = () => useAuthStatus() !== "loading";

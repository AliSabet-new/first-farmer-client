"use client";

import { ApiError } from "@/lib/api-client";
import { useIsClient } from "@/lib/use-is-client";
import { useProfile } from "@/features/profile/api/use-profile.api";
import { useSession } from "@/providers/session-provider";

export type AuthStatus = "loading" | "authenticated" | "unauthenticated";

/**
 * Single client auth gate for navigation/UI.
 * During SSR and the first hydration paint, returns a stable status so tab markup
 * matches between server and client (avoids div vs Link hydration errors).
 */
export const useAuthStatus = (): AuthStatus => {
  const { hasSession } = useSession();
  const isClient = useIsClient();
  const { data, isLoading, isFetched, isError, error } = useProfile();

  if (!hasSession) {
    return "unauthenticated";
  }

  // Profile query is client-only; keep markup stable until after hydration.
  if (!isClient) {
    return "authenticated";
  }

  if (!isFetched && isLoading) {
    return "loading";
  }

  if (data) {
    return "authenticated";
  }

  if (
    isError &&
    error instanceof ApiError &&
    (error.status === 401 || error.status === 403)
  ) {
    return "unauthenticated";
  }

  return "authenticated";
};

export const useAuthReady = () => useAuthStatus() !== "loading";

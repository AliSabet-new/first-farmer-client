"use client";

import { useEffect, useRef } from "react";
import { useQueryClient } from "@tanstack/react-query";

import { ApiError, NetworkError, refreshAccessToken } from "@/lib/api-client";
import { isBrowserOffline } from "@/hooks/use-network-status";
import { profileQueryOptions } from "@/features/profile/api/profile-query";
import { useSession } from "@/providers/session-provider";

/**
 * When cookies suggest a session but access may be expired, validate via profile
 * (api-client refreshes on 401). Only mark logged-out on definitive auth failure —
 * never on transient 5xx/network (502 / offline must not force re-login).
 */
export const AuthSessionBootstrap = () => {
  const { hasSession, setHasSession } = useSession();
  const queryClient = useQueryClient();
  const inFlightRef = useRef(false);

  useEffect(() => {
    if (!hasSession || inFlightRef.current) return;

    let cancelled = false;
    inFlightRef.current = true;

    const recover = async () => {
      try {
        if (isBrowserOffline()) return;

        await queryClient.fetchQuery(profileQueryOptions);
        if (cancelled) return;
        setHasSession(true);
        window.dispatchEvent(new Event("auth:success"));
      } catch (error) {
        if (cancelled) return;

        // Offline / network blips must never clear the session cookie state.
        if (error instanceof NetworkError || isBrowserOffline()) return;

        const isAuthDeath =
          error instanceof ApiError &&
          (error.status === 401 || error.status === 403);

        if (isAuthDeath) {
          setHasSession(false);
          window.dispatchEvent(new Event("auth:logout"));
        }
        // Transient failures: keep hasSession as-is; cookies may still be valid.
      } finally {
        inFlightRef.current = false;
      }
    };

    void recover();

    return () => {
      cancelled = true;
    };
  }, [hasSession, queryClient, setHasSession]);

  return null;
};

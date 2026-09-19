"use client";

import { useEffect, useRef } from "react";
import { useQueryClient } from "@tanstack/react-query";

import { refreshAccessToken } from "@/lib/api-client";
import { profileQueryOptions } from "@/features/profile/api/profile-query";
import { useSession } from "@/providers/session-provider";

/**
 * When the browser reports connectivity again, quietly renew the access cookie
 * and revalidate profile so navigation / gated UI unstick without a full reload.
 */
export const AuthNetworkRecovery = () => {
  const { hasSession, setHasSession } = useSession();
  const queryClient = useQueryClient();
  const inFlightRef = useRef(false);
  /** Remember session across brief false logouts while offline. */
  const hadSessionRef = useRef(hasSession);

  useEffect(() => {
    if (hasSession) hadSessionRef.current = true;
  }, [hasSession]);

  useEffect(() => {
    const recover = async () => {
      if (inFlightRef.current) return;
      // Only recover if we believe the user was (or still is) signed in.
      if (!hasSession && !hadSessionRef.current) return;

      inFlightRef.current = true;
      try {
        const result = await refreshAccessToken();
        if (result === "ok") {
          hadSessionRef.current = true;
          setHasSession(true);
          void queryClient.invalidateQueries({
            queryKey: profileQueryOptions.queryKey,
          });
          return;
        }

        // Soft-failed refresh (transient) — still try profile if session flag is on.
        if (result === "denied") return;

        if (hasSession || hadSessionRef.current) {
          try {
            await queryClient.fetchQuery({
              ...profileQueryOptions,
              staleTime: 0,
            });
            setHasSession(true);
            hadSessionRef.current = true;
            window.dispatchEvent(new Event("auth:success"));
          } catch {
            // Still unreachable or truly expired — leave state alone;
            // definitive logout only comes from refresh 401/403.
          }
        }
      } finally {
        inFlightRef.current = false;
      }
    };

    const onOnline = () => {
      void recover();
    };

    window.addEventListener("online", onOnline);
    window.addEventListener("network:online", onOnline);

    return () => {
      window.removeEventListener("online", onOnline);
      window.removeEventListener("network:online", onOnline);
    };
  }, [hasSession, queryClient, setHasSession]);

  return null;
};

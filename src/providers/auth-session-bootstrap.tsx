"use client";

import { useEffect, useRef } from "react";

import { ApiError, api } from "@/lib/api-client";
import { useSession } from "@/providers/session-provider";

/**
 * When cookies suggest a session but access may be expired, validate via profile
 * (api-client refreshes on 401). Only mark logged-out on definitive auth failure —
 * never on transient 5xx/network (502 must not force re-login).
 */
export const AuthSessionBootstrap = () => {
  const { hasSession, setHasSession } = useSession();
  const inFlightRef = useRef(false);

  useEffect(() => {
    if (!hasSession || inFlightRef.current) return;

    let cancelled = false;
    inFlightRef.current = true;

    const recover = async () => {
      try {
        await api.get("/users/profile");
        if (cancelled) return;
        setHasSession(true);
        window.dispatchEvent(new Event("auth:success"));
      } catch (error) {
        if (cancelled) return;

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
  }, [hasSession, setHasSession]);

  return null;
};

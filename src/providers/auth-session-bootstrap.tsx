"use client";

import { useEffect, useRef } from "react";

import { api } from "@/lib/api-client";
import { useSession } from "@/providers/session-provider";

/**
 * When cookies suggest a session but access may be expired, validate via profile
 * (api-client refreshes on 401) before treating the user as logged out.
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
      } catch {
        if (!cancelled) {
          setHasSession(false);
        }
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

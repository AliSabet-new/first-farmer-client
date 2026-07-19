"use client";

import { useEffect, useRef } from "react";
import { useQueryClient } from "@tanstack/react-query";

import { refreshAccessToken } from "@/lib/api-client";
import { useSession } from "@/providers/session-provider";

const IDLE_REFRESH_MS = 2 * 60_000;

/**
 * Renews the access cookie while a refresh cookie still exists, so expiry
 * never looks like a logout on return to the tab or first paint.
 */
export const AuthSessionKeepAlive = () => {
  const queryClient = useQueryClient();
  const { hasSession } = useSession();
  const hiddenAtRef = useRef<number>(0);
  const inFlightRef = useRef(false);

  useEffect(() => {
    if (!hasSession) return;

    let cancelled = false;

    const renew = async () => {
      if (cancelled || inFlightRef.current) return;
      if (typeof document !== "undefined" && document.visibilityState === "hidden") {
        return;
      }

      inFlightRef.current = true;
      try {
        const ok = await refreshAccessToken();
        if (ok && !cancelled) {
          void queryClient.invalidateQueries({ queryKey: ["profile"] });
        }
      } finally {
        inFlightRef.current = false;
      }
    };

    // First load is covered by api-client 401→refresh and proxy refresh.
    // Renew again only after the tab was idle/hidden for a while.

    const onVisibility = () => {
      if (document.visibilityState === "hidden") {
        hiddenAtRef.current = Date.now();
        return;
      }

      const hiddenFor = Date.now() - (hiddenAtRef.current || 0);
      if (hiddenAtRef.current && hiddenFor >= IDLE_REFRESH_MS) {
        void renew();
      }
    };

    const onFocus = () => {
      const hiddenFor = Date.now() - (hiddenAtRef.current || 0);
      if (hiddenAtRef.current && hiddenFor >= IDLE_REFRESH_MS) {
        void renew();
      }
    };

    document.addEventListener("visibilitychange", onVisibility);
    window.addEventListener("focus", onFocus);

    return () => {
      cancelled = true;
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("focus", onFocus);
    };
  }, [hasSession, queryClient]);

  return null;
};

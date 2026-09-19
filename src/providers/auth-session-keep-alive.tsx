"use client";

import { useEffect, useRef } from "react";
import { useQueryClient } from "@tanstack/react-query";

import { refreshAccessToken } from "@/lib/api-client";
import { useSession } from "@/providers/session-provider";

const IDLE_REFRESH_MS = 90_000;
const VISIBLE_REFRESH_MS = 4 * 60_000;

/**
 * Renews the access cookie while a refresh cookie still exists, so expiry
 * never looks like a logout on return to the tab.
 * Transient refresh failures (502) are ignored — only auth:logout clears session.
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
      if (
        typeof document !== "undefined" &&
        document.visibilityState === "hidden"
      ) {
        return;
      }

      inFlightRef.current = true;
      try {
        const result = await refreshAccessToken();
        if (result === "ok" && !cancelled) {
          void queryClient.invalidateQueries({ queryKey: ["profile"] });
        }
      } finally {
        inFlightRef.current = false;
      }
    };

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

    // Soft keep-alive while the tab stays open (access tokens are short-lived).
    const intervalId = window.setInterval(() => {
      if (document.visibilityState === "visible") {
        void renew();
      }
    }, VISIBLE_REFRESH_MS);

    document.addEventListener("visibilitychange", onVisibility);
    window.addEventListener("focus", onFocus);

    return () => {
      cancelled = true;
      window.clearInterval(intervalId);
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("focus", onFocus);
    };
  }, [hasSession, queryClient]);

  return null;
};

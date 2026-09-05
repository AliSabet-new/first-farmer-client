"use client";

import { useCallback, useEffect, useRef, useState } from "react";

export type NetworkStatus = "online" | "offline" | "reconnecting";

type UseNetworkStatusResult = {
  status: NetworkStatus;
  isOnline: boolean;
  isOffline: boolean;
};

const PROBE_TIMEOUT_MS = 2_500;

const readNavigatorOnline = () =>
  typeof navigator === "undefined" ? true : navigator.onLine;

/** Lightweight same-origin probe — `navigator.onLine` alone is often optimistic. */
const probeConnectivity = async (): Promise<boolean> => {
  if (typeof window === "undefined") return true;
  if (!navigator.onLine) return false;

  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), PROBE_TIMEOUT_MS);

  try {
    // Cache-bust so we don't get a stale "ok" while truly offline.
    // Any HTTP response (even 404) means the network path works.
    await fetch(`/favicon.ico?__net=${Date.now()}`, {
      method: "HEAD",
      cache: "no-store",
      signal: controller.signal,
    });
    return true;
  } catch {
    return false;
  } finally {
    window.clearTimeout(timer);
  }
};

/**
 * Tracks browser connectivity with online/offline events + a soft probe on
 * reconnect. Dispatches `network:online` / `network:offline` for auth recovery.
 */
export const useNetworkStatus = (): UseNetworkStatusResult => {
  const [status, setStatus] = useState<NetworkStatus>(() =>
    readNavigatorOnline() ? "online" : "offline",
  );
  const probeInFlight = useRef(false);

  const markOffline = useCallback(() => {
    setStatus("offline");
    if (typeof window !== "undefined") {
      window.dispatchEvent(new Event("network:offline"));
    }
  }, []);

  const markOnline = useCallback(() => {
    setStatus("online");
    if (typeof window !== "undefined") {
      window.dispatchEvent(new Event("network:online"));
    }
  }, []);

  const verifyOnline = useCallback(async () => {
    if (probeInFlight.current) return;
    probeInFlight.current = true;
    setStatus((prev) => (prev === "offline" ? "reconnecting" : prev));

    try {
      const ok = await probeConnectivity();
      if (ok) markOnline();
      else markOffline();
    } finally {
      probeInFlight.current = false;
    }
  }, [markOffline, markOnline]);

  useEffect(() => {
    const onOffline = () => markOffline();
    const onOnline = () => {
      void verifyOnline();
    };

    window.addEventListener("offline", onOffline);
    window.addEventListener("online", onOnline);

    // Correct optimistic "online" after hydration.
    if (!navigator.onLine) {
      markOffline();
    }

    return () => {
      window.removeEventListener("offline", onOffline);
      window.removeEventListener("online", onOnline);
    };
  }, [markOffline, verifyOnline]);

  return {
    status,
    isOnline: status === "online",
    isOffline: status === "offline" || status === "reconnecting",
  };
};

export const isBrowserOffline = () =>
  typeof navigator !== "undefined" && !navigator.onLine;

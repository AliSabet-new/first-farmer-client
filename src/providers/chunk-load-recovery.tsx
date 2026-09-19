"use client";

import { useEffect } from "react";

const RELOAD_KEY = "ff:chunk-reload";
const RELOAD_WINDOW_MS = 15_000;

const isRecoverableNavError = (error: unknown) => {
  if (!error) return false;
  const name =
    typeof error === "object" && error !== null && "name" in error
      ? String((error as { name?: unknown }).name ?? "")
      : "";
  const message =
    typeof error === "object" && error !== null && "message" in error
      ? String((error as { message?: unknown }).message ?? "")
      : String(error);

  return (
    name === "ChunkLoadError" ||
    message.includes("ChunkLoadError") ||
    message.includes("Loading chunk") ||
    message.includes("Failed to load chunk") ||
    message.includes("error loading dynamically imported module") ||
    message.includes("Importing a module script failed") ||
    message.includes("Failed to fetch dynamically imported module") ||
    message.includes("Loading CSS chunk")
  );
};

const shouldReloadOnce = () => {
  try {
    const raw = sessionStorage.getItem(RELOAD_KEY);
    const last = raw ? Number(raw) : 0;
    const now = Date.now();
    if (last && now - last < RELOAD_WINDOW_MS) return false;
    sessionStorage.setItem(RELOAD_KEY, String(now));
    return true;
  } catch {
    return true;
  }
};

/**
 * After a deploy / offline blip / slow network, the browser may fail to load
 * route chunks. One hard reload recovers navigation.
 */
export const ChunkLoadRecovery = () => {
  useEffect(() => {
    const reload = () => {
      if (!shouldReloadOnce()) return;
      window.location.reload();
    };

    const onError = (event: ErrorEvent) => {
      if (isRecoverableNavError(event.error) || isRecoverableNavError(event.message)) {
        event.preventDefault();
        reload();
      }
    };

    const onRejection = (event: PromiseRejectionEvent) => {
      if (isRecoverableNavError(event.reason)) {
        event.preventDefault();
        reload();
      }
    };

    window.addEventListener("error", onError);
    window.addEventListener("unhandledrejection", onRejection);

    return () => {
      window.removeEventListener("error", onError);
      window.removeEventListener("unhandledrejection", onRejection);
    };
  }, []);

  return null;
};

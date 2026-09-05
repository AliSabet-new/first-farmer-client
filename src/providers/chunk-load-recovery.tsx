"use client";

import { useEffect } from "react";

const RELOAD_KEY = "ff:chunk-reload";
const RELOAD_WINDOW_MS = 15_000;

const isChunkLoadError = (error: unknown) => {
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
    message.includes("error loading dynamically imported module")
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
 * After a deploy / `bun dev` restart / offline blip, the browser may still
 * reference stale Turbopack chunks. One hard reload recovers navigation.
 */
export const ChunkLoadRecovery = () => {
  useEffect(() => {
    const reload = () => {
      if (!shouldReloadOnce()) return;
      window.location.reload();
    };

    const onError = (event: ErrorEvent) => {
      if (isChunkLoadError(event.error) || isChunkLoadError(event.message)) {
        event.preventDefault();
        reload();
      }
    };

    const onRejection = (event: PromiseRejectionEvent) => {
      if (isChunkLoadError(event.reason)) {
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

"use client";

import { useEffect } from "react";

const RELOAD_KEY_PREFIX = "ff:chunk-reload:v2:";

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
  const key = `${RELOAD_KEY_PREFIX}${window.location.pathname}`;
  try {
    if (sessionStorage.getItem(key)) return false;
    sessionStorage.setItem(key, "1");
    return true;
  } catch (error) {
    console.error("[chunk-load-recovery] Unable to persist reload guard; skipping automatic reload.", error);
    return false;
  }
};

/**
 * After a deploy / offline blip / slow network, the browser may fail to load
 * route chunks. One hard reload recovers navigation.
 */
export const ChunkLoadRecovery = () => {
  useEffect(() => {
    const reload = (error: unknown) => {
      if (!shouldReloadOnce()) {
        console.error(
          "[chunk-load-recovery] Chunk load failed again after an automatic reload; reload loop prevented.",
          error,
        );
        return;
      }
      console.warn("[chunk-load-recovery] Reloading once after a chunk load error.", error);
      window.location.reload();
    };

    const onError = (event: ErrorEvent) => {
      if (isRecoverableNavError(event.error) || isRecoverableNavError(event.message)) {
        event.preventDefault();
        reload(event.error ?? event.message);
      }
    };

    const onRejection = (event: PromiseRejectionEvent) => {
      if (isRecoverableNavError(event.reason)) {
        event.preventDefault();
        reload(event.reason);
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

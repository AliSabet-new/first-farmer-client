"use client";

import { useEffect, useRef, useState } from "react";
import { Wifi, WifiOff } from "lucide-react";

import { useNetworkStatus } from "@/hooks/use-network-status";
import { Z_INDEX } from "@/constants";
import { cn } from "@/lib/utils";

type BannerMode = "hidden" | "offline" | "restored";

const RESTORED_VISIBLE_MS = 2_200;

/**
 * Snapp-style connectivity strip: sticky top banner while offline, brief
 * success flash when the connection returns.
 */
export const NetworkStatusBanner = () => {
  const { status, isOffline } = useNetworkStatus();
  const [mode, setMode] = useState<BannerMode>("hidden");
  const wasOfflineRef = useRef(false);
  const restoredTimerRef = useRef<number | null>(null);

  useEffect(() => {
    if (isOffline) {
      wasOfflineRef.current = true;
      if (restoredTimerRef.current) {
        window.clearTimeout(restoredTimerRef.current);
        restoredTimerRef.current = null;
      }
      setMode("offline");
      return;
    }

    if (wasOfflineRef.current && status === "online") {
      wasOfflineRef.current = false;
      setMode("restored");
      restoredTimerRef.current = window.setTimeout(() => {
        setMode("hidden");
        restoredTimerRef.current = null;
      }, RESTORED_VISIBLE_MS);
      return;
    }

    if (status === "online" && mode === "offline") {
      setMode("hidden");
    }
  }, [isOffline, status, mode]);

  useEffect(
    () => () => {
      if (restoredTimerRef.current) window.clearTimeout(restoredTimerRef.current);
    },
    [],
  );

  const visible = mode !== "hidden";
  const isRestored = mode === "restored";

  return (
    <div
      role="status"
      aria-live="polite"
      aria-hidden={!visible}
      className={cn(
        "pointer-events-none fixed inset-x-0 top-0 flex justify-center px-3 pt-[max(0.5rem,env(safe-area-inset-top))] transition-all duration-300 ease-out",
        visible
          ? "translate-y-0 opacity-100"
          : "pointer-events-none -translate-y-full opacity-0",
      )}
      style={{ zIndex: Z_INDEX.networkBanner }}
    >
      <div
        className={cn(
          "flex max-w-md items-center gap-2 rounded-full px-3.5 py-2 text-[12px] font-semibold shadow-lg ring-1 backdrop-blur-md transition-colors duration-300",
          isRestored
            ? "bg-emerald-600/95 text-white ring-emerald-400/40"
            : "bg-zinc-900/95 text-white ring-white/10",
        )}
      >
        <span
          className={cn(
            "flex size-6 shrink-0 items-center justify-center rounded-full",
            isRestored ? "bg-white/20" : "bg-white/10",
          )}
        >
          {isRestored ? (
            <Wifi className="size-3.5" aria-hidden />
          ) : (
            <WifiOff className="size-3.5" aria-hidden />
          )}
        </span>
        <span className="leading-5">
          {isRestored
            ? "اتصال برقرار شد"
            : status === "reconnecting"
              ? "در حال اتصال مجدد…"
              : "اتصال اینترنت برقرار نیست"}
        </span>
        {!isRestored ? (
          <span
            className="ms-0.5 size-1.5 shrink-0 animate-pulse rounded-full bg-amber-400"
            aria-hidden
          />
        ) : null}
      </div>
    </div>
  );
};

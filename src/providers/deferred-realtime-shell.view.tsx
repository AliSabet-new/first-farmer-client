"use client";

import { useEffect, useState, type ReactNode } from "react";
import { usePathname } from "next/navigation";

import { AuthProfileWarmup } from "@/providers/auth-profile-warmup";
import { SocketProvider } from "@/providers/socket-provider";
import { ChatRealtimeProvider } from "@/features/chat/hooks/chat-realtime-provider";
import { PushPermissionPrompt } from "@/features/push/push-permission-prompt.view";
import { isHomeLikePath } from "@/lib/home-path";
import { isConstrainedConnection } from "@/lib/network-connection";

/**
 * On `/`, delay socket connect + push prompt + profile warmup until idle
 * or first interaction so they do not fight LCP. Other routes enable immediately.
 */
export const DeferredRealtimeShell = ({ children }: { children: ReactNode }) => {
  const pathname = usePathname();
  const isHome = isHomeLikePath(pathname);
  const [heavyReady, setHeavyReady] = useState(!isHome);

  useEffect(() => {
    if (!isHome) {
      setHeavyReady(true);
      return;
    }

    let cancelled = false;
    const enable = () => {
      if (!cancelled) setHeavyReady(true);
    };

    const constrained = isConstrainedConnection();
    const delayMs = constrained ? 7000 : 2800;
    const timeoutId = window.setTimeout(enable, delayMs);

    const onInteract = () => enable();
    window.addEventListener("pointerdown", onInteract, { once: true });
    window.addEventListener("keydown", onInteract, { once: true });
    window.addEventListener("touchstart", onInteract, { once: true });

    let idleId: number | undefined;
    if (!constrained && typeof window.requestIdleCallback === "function") {
      idleId = window.requestIdleCallback(enable, { timeout: 4000 });
    }

    return () => {
      cancelled = true;
      window.clearTimeout(timeoutId);
      window.removeEventListener("pointerdown", onInteract);
      window.removeEventListener("keydown", onInteract);
      window.removeEventListener("touchstart", onInteract);
      if (
        idleId != null &&
        typeof window.cancelIdleCallback === "function"
      ) {
        window.cancelIdleCallback(idleId);
      }
    };
  }, [isHome]);

  return (
    <SocketProvider autoConnect={heavyReady}>
      <ChatRealtimeProvider>
        {heavyReady ? <AuthProfileWarmup /> : null}
        {children}
        {heavyReady ? <PushPermissionPrompt /> : null}
      </ChatRealtimeProvider>
    </SocketProvider>
  );
};

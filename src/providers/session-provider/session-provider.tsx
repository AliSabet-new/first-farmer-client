"use client";

import { useCallback, useEffect, useState, type ReactNode } from "react";

import { SessionContext } from "@/providers/session-provider/session-context";

type SessionProviderProps = {
  initialHasSession: boolean;
  children: ReactNode;
};

export function SessionProvider({
  initialHasSession,
  children,
}: SessionProviderProps) {
  const [hasSession, setHasSession] = useState(initialHasSession);

  useEffect(() => {
    setHasSession(initialHasSession);
  }, [initialHasSession]);

  const onAuthSuccess = useCallback(() => setHasSession(true), []);
  const onAuthLogout = useCallback(() => setHasSession(false), []);

  useEffect(() => {
    window.addEventListener("auth:success", onAuthSuccess);
    window.addEventListener("auth:logout", onAuthLogout);
    return () => {
      window.removeEventListener("auth:success", onAuthSuccess);
      window.removeEventListener("auth:logout", onAuthLogout);
    };
  }, [onAuthSuccess, onAuthLogout]);

  return (
    <SessionContext.Provider value={{ hasSession, setHasSession }}>
      {children}
    </SessionContext.Provider>
  );
}

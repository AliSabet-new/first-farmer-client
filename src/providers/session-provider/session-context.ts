"use client";

import { createContext } from "react";

export type SessionContextValue = {
  hasSession: boolean;
  setHasSession: (value: boolean) => void;
};

export const SessionContext = createContext<SessionContextValue | null>(null);

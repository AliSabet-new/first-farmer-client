"use client";

import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { useSocket } from "@/hooks/socket/use-socket";

import type { UseSocketReturn } from "@/hooks/socket/types";

import type { SocketProviderProps } from "@/providers/socket-provider/types";

interface SocketContextType {
  socket: UseSocketReturn;
}

const SocketContext = createContext<SocketContextType | null>(null);

export const SocketProvider = ({
  children,
  autoConnect = true,
}: SocketProviderProps) => {
  const [token, setToken] = useState<string | null>(null);
  const [userId, setUserId] = useState<string | null>(null);

  useEffect(() => {
    const handler = () => {
      // setToken(""); // Todo!: catch token from cookies and add it here with userId
    };

    window.addEventListener("token-changed", handler);

    return () => {
      window.removeEventListener("token-changed", handler);
    };
  }, []);

  const socketConfig = useMemo(
    () => ({
      connectionType: "broadcast" as const,
      autoConnect,
      withCredentials: true,
      handshake: {
        token: token || undefined,
        userId: userId || undefined,
      },
    }),
    [token, userId, autoConnect],
  );

  const socket = useSocket(socketConfig);

  const value = useMemo(() => ({ socket }), [socket]);

  return (
    <SocketContext.Provider value={value}>{children}</SocketContext.Provider>
  );
};

export const useSocketContext = () => {
  const context = useContext(SocketContext);
  if (!context) {
    throw new Error("useSocketContext must be used within SocketProvider");
  }
  return context;
};

"use client";

import { io, type Socket } from "socket.io-client";
import { useEffect, useRef, useState, useCallback, useMemo } from "react";

import type { SocketConfig, UseSocketReturn } from "@/hooks/socket/types";

import { resolveSocketUrl } from "@/lib/resolve-socket-url";

/**
 * Keep socket lifecycle stable across renders.
 * Callers often pass inline config objects; depending on that object identity
 * recreates `connect` every render → connect/disconnect setState loop
 * ("Maximum update depth exceeded") and severe memory growth.
 */
export const useSocket = (config?: SocketConfig): UseSocketReturn => {
  const [socket, setSocket] = useState<Socket | null>(null);
  const [connected, setConnected] = useState(false);
  const [connecting, setConnecting] = useState(false);
  const [error, setError] = useState<Error | null>(null);
  const socketRef = useRef<Socket | null>(null);
  const eventHandlersRef = useRef<Map<string, Set<(data: unknown) => void>>>(
    new Map(),
  );
  const configRef = useRef(config);
  configRef.current = config;

  const autoConnect = config?.autoConnect !== false;
  const url = config?.url || resolveSocketUrl() || "";
  const connectionType = config?.connectionType || "broadcast";
  const roomId = config?.handshake?.roomId;
  const handshakeUserId = config?.handshake?.userId;
  const handshakeToken = config?.handshake?.token;
  const withCredentials = Boolean(config?.withCredentials);

  const buildSocketOptions = useCallback(() => {
    const current = configRef.current;
    const resolvedUrl = current?.url || resolveSocketUrl();
    const type = current?.connectionType || "broadcast";

    const baseOptions: Record<string, unknown> = {
      reconnection: current?.reconnection ?? true,
      reconnectionAttempts: current?.reconnectionAttempts ?? 5,
      reconnectionDelay: current?.reconnectionDelay ?? 1000,
      reconnectionDelayMax: current?.reconnectionDelayMax ?? 5000,
      timeout: current?.timeout ?? 20000,
      transports: current?.transports ?? ["websocket", "polling"],
      autoConnect: current?.autoConnect ?? true,
      withCredentials: current?.withCredentials,
    };

    const handshake = current?.handshake || {};
    const query = { ...(current?.query || {}) };
    const auth = { ...(current?.auth || {}) };

    if (type === "room" && handshake.roomId) {
      query.roomId = String(handshake.roomId);
    }

    if (type === "direct" && handshake.userId) {
      query.targetUserId = String(handshake.userId);
    }

    if (handshake.userId) {
      query.userId = String(handshake.userId);
    }

    if (handshake.token) {
      auth.token = handshake.token;
    }

    if (Object.keys(query).length > 0) {
      baseOptions.query = query;
    }

    if (Object.keys(auth).length > 0) {
      baseOptions.auth = auth;
    }

    return { url: resolvedUrl, options: baseOptions };
  }, []);

  const connect = useCallback(() => {
    if (socketRef.current?.connected) {
      return;
    }

    if (socketRef.current) {
      socketRef.current.connect();
      return;
    }

    setConnecting(true);
    setError(null);

    try {
      const { url: socketUrl, options } = buildSocketOptions();
      const newSocket = io(socketUrl, options);
      const current = configRef.current;

      newSocket.on("connect", () => {
        setConnected(true);
        setConnecting(false);
        setError(null);

        const type = current?.connectionType || "broadcast";
        const handshake = current?.handshake || {};

        if (type === "room" && handshake.roomId) {
          newSocket.emit("join_room", { roomId: handshake.roomId });
        }
      });

      newSocket.on("disconnect", (reason) => {
        setConnected(false);
        setConnecting(false);
        if (reason === "io server disconnect") {
          newSocket.connect();
        }
      });

      newSocket.on("connect_error", (err) => {
        setError(err);
        setConnecting(false);
        setConnected(false);
      });

      newSocket.on("error", (err) => {
        setError(err instanceof Error ? err : new Error(String(err)));
      });

      socketRef.current = newSocket;
      setSocket(newSocket);
    } catch (err) {
      const nextError = err instanceof Error ? err : new Error(String(err));
      setError(nextError);
      setConnecting(false);
      setConnected(false);
    }
  }, [buildSocketOptions]);

  const disconnect = useCallback(() => {
    if (socketRef.current) {
      socketRef.current.disconnect();
      socketRef.current = null;
      setSocket(null);
      setConnected(false);
      setConnecting(false);
      eventHandlersRef.current.clear();
    }
  }, []);

  const on = useCallback(
    <T = unknown>(event: string, callback: (data: T) => void) => {
      if (!socketRef.current) {
        return () => {};
      }

      const handler = (data: T) => {
        callback(data);
      };

      socketRef.current.on(event, handler);

      if (!eventHandlersRef.current.has(event)) {
        eventHandlersRef.current.set(event, new Set());
      }
      eventHandlersRef.current
        .get(event)
        ?.add(handler as (data: unknown) => void);

      return () => {
        if (socketRef.current) {
          socketRef.current.off(event, handler);
          eventHandlersRef.current
            .get(event)
            ?.delete(handler as (data: unknown) => void);
        }
      };
    },
    [],
  );

  const emit = useCallback(<T = unknown>(event: string, data?: T) => {
    if (!socketRef.current?.connected) {
      console.warn("Socket is not connected. Cannot emit event:", event);
      return;
    }

    socketRef.current.emit(event, data);
  }, []);

  useEffect(() => {
    if (!autoConnect) {
      return () => {
        disconnect();
      };
    }

    const timeoutId = setTimeout(() => {
      connect();
    }, 0);

    return () => {
      clearTimeout(timeoutId);
      disconnect();
    };
    // Primitive identity only — never depend on the whole config object.
  }, [
    autoConnect,
    url,
    connectionType,
    roomId,
    handshakeUserId,
    handshakeToken,
    withCredentials,
    connect,
    disconnect,
  ]);

  return useMemo(
    () => ({
      socket,
      connected,
      connecting,
      error,
      on,
      emit,
      connect,
      disconnect,
    }),
    [socket, connected, connecting, error, on, emit, connect, disconnect],
  );
};

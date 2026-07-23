import { SOCKET_URL } from "@/constants";

/**
 * Socket.io attaches to the same HTTP server as the API (not a separate port).
 * In production, prefer same-origin + nginx `/socket.io/` proxy when env is unset.
 */
export const resolveSocketUrl = (): string => {
  const configured = SOCKET_URL?.replace(/\/$/, "") ?? "";

  if (configured.startsWith("http")) return configured;

  if (typeof window !== "undefined") {
    if (configured.startsWith("/")) {
      return `${window.location.origin}${configured}`;
    }
    return window.location.origin;
  }

  return configured;
};

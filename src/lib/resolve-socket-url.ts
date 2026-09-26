import { SOCKET_URL } from "@/constants";

const isLoopbackHost = (hostname: string) =>
  hostname === "localhost" || hostname === "127.0.0.1" || hostname === "[::1]";

/**
 * Socket.io attaches to the API HTTP server (port 5000 in local dev).
 * When the app is opened via LAN IP on a phone, `localhost` in env points at
 * the phone — rewrite loopback hosts to the page hostname so sockets work.
 */
export const resolveSocketUrl = (): string => {
  const configured = SOCKET_URL?.replace(/\/$/, "") ?? "";

  if (typeof window !== "undefined") {
    const pageHost = window.location.hostname;

    if (configured.startsWith("http")) {
      try {
        const url = new URL(configured);
        if (isLoopbackHost(url.hostname) && !isLoopbackHost(pageHost)) {
          url.hostname = pageHost;
          return url.origin;
        }
        return url.origin;
      } catch {
        return configured;
      }
    }

    if (configured.startsWith("/")) {
      return `${window.location.origin}${configured}`;
    }

    return window.location.origin;
  }

  return configured || "http://localhost:5000";
};

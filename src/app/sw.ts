/// <reference lib="esnext" />
/// <reference lib="webworker" />
import { defaultCache, PAGES_CACHE_NAME } from "@serwist/turbopack/worker";
import type { PrecacheEntry, RuntimeCaching, SerwistGlobalConfig } from "serwist";
import { ExpirationPlugin, NetworkFirst, Serwist } from "serwist";

declare global {
  interface WorkerGlobalScope extends SerwistGlobalConfig {
    __SW_MANIFEST: (PrecacheEntry | string)[] | undefined;
  }
}

declare const self: ServiceWorkerGlobalScope;

/**
 * Same paths as `proxy.ts`. The worker must not answer these: `fetch()` inside
 * the worker follows the login redirect and can leave the invite screen on screen
 * while the address bar stays on the protected URL.
 */
const matchesProtectedPath = (pathname: string) => {
  const routes = [
    "/profile",
    "/products/new",
    "/supplier-products",
    "/ads/new",
    "/user/fun",
    "/video/new",
    "/videos/new",
    "/chats",
    "/chat",
    "/suppliers/apply",
    "/suppliers/apply-intro",
    "/product-suppliers/apply",
    "/product-suppliers/request",
    "/inputs-suppliers/apply",
    "/inputs-suppliers/request",
    "/equipment-suppliers/apply",
    "/equipment-suppliers/request",
  ];

  if (routes.some((route) => pathname === route || pathname.startsWith(`${route}/`))) {
    return true;
  }

  return /^\/(?:product|inputs|equipment)-suppliers\/[^/]+\/request(?:\/|$)/.test(pathname);
};

const isAuthGatedRequest = ({ request, url }: { request: Request; url: URL }) => {
  if (!matchesProtectedPath(url.pathname)) return false;
  return (
    request.mode === "navigate" ||
    request.destination === "document" ||
    request.headers.get("RSC") === "1" ||
    request.headers.get("Next-Router-Prefetch") === "1"
  );
};

const skipAuthGated = (entry: RuntimeCaching): RuntimeCaching => ({
  ...entry,
  matcher: (context) => {
    if (isAuthGatedRequest(context)) return false;
    const { matcher } = entry;
    if (typeof matcher === "function") return matcher(context);
    if (typeof matcher === "string") return context.url.href.includes(matcher);
    return matcher.test(context.url.href);
  },
});

/** Prefer cache after a short wait so RSC / document navigations cannot hang forever. */
const navigationTimeoutCache: RuntimeCaching[] = [
  {
    matcher: ({ request, url: { pathname }, sameOrigin }) =>
      request.headers.get("RSC") === "1" &&
      request.headers.get("Next-Router-Prefetch") === "1" &&
      sameOrigin &&
      !pathname.startsWith("/api/"),
    handler: new NetworkFirst({
      cacheName: PAGES_CACHE_NAME.rscPrefetch,
      networkTimeoutSeconds: 8,
      plugins: [
        new ExpirationPlugin({
          maxEntries: 32,
          maxAgeSeconds: 24 * 60 * 60,
        }),
      ],
    }),
  },
  {
    matcher: ({ request, url: { pathname }, sameOrigin }) =>
      request.headers.get("RSC") === "1" && sameOrigin && !pathname.startsWith("/api/"),
    handler: new NetworkFirst({
      cacheName: PAGES_CACHE_NAME.rsc,
      networkTimeoutSeconds: 8,
      plugins: [
        new ExpirationPlugin({
          maxEntries: 32,
          maxAgeSeconds: 24 * 60 * 60,
        }),
      ],
    }),
  },
  {
    matcher: ({ request }) => request.mode === "navigate",
    handler: new NetworkFirst({
      cacheName: PAGES_CACHE_NAME.html,
      networkTimeoutSeconds: 8,
      plugins: [
        new ExpirationPlugin({
          maxEntries: 32,
          maxAgeSeconds: 24 * 60 * 60,
          maxAgeFrom: "last-used",
        }),
      ],
    }),
  },
];

const serwist = new Serwist({
  precacheEntries: self.__SW_MANIFEST,
  skipWaiting: true,
  clientsClaim: true,
  navigationPreload: true,
  runtimeCaching: [...navigationTimeoutCache, ...defaultCache].map(skipAuthGated),
  fallbacks: {
    entries: [
      {
        url: "/~offline",
        matcher({ request }) {
          return request.destination === "document";
        },
      },
    ],
  },
});

serwist.addEventListeners();

type PushMessage = {
  title?: string;
  body?: string;
  url?: string;
  dir?: NotificationDirection;
  lang?: string;
};

self.addEventListener("push", (event) => {
  let data: PushMessage = {};
  try {
    data = event.data?.json() ?? {};
  } catch {
    data = { body: event.data?.text() };
  }
  const title = data.title?.trim() || "اول‌کشاورز";
  const body = data.body?.trim() || "یک پیام جدید دارید.";
  event.waitUntil(
    self.registration.showNotification(title, {
      body,
      lang: "fa",
      dir: data.dir === "ltr" ? "ltr" : "rtl",
      data: { url: data.url || "/" },
      tag: data.url || title,
    }),
  );
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const raw = (event.notification.data as { url?: string } | undefined)?.url || "/";
  const target = new URL(raw, self.location.origin).href;
  event.waitUntil(self.clients.openWindow(target));
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      const names = await caches.keys();
      await Promise.all(
        names.map(async (name) => {
          const cache = await caches.open(name);
          const keys = await cache.keys();
          await Promise.all(
            keys.map((cachedRequest) => {
              const path = new URL(cachedRequest.url).pathname;
              return matchesProtectedPath(path) ? cache.delete(cachedRequest) : undefined;
            }),
          );
        }),
      );
    })(),
  );
});

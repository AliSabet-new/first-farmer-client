import type { NextConfig } from "next";
import { withSerwist } from "@serwist/turbopack";

const parseOrigin = (raw?: string | null) => {
  if (!raw?.trim() || raw.startsWith("/")) return null;
  try {
    const withProtocol = /^https?:\/\//i.test(raw) ? raw : `http://${raw}`;
    return new URL(withProtocol);
  } catch {
    return null;
  }
};

const apiServerOrigin = (() => {
  const raw =
    process.env.API_SERVER_URL ??
    process.env.NEXT_PUBLIC_STORAGE_URL ??
    "http://localhost:5000";
  const url = parseOrigin(raw) ?? parseOrigin("http://localhost:5000");
  return url ? `${url.protocol}//${url.host}` : "http://localhost:5000";
})();

const pushRemotePattern = (
  patterns: NonNullable<NextConfig["images"]>["remotePatterns"],
  raw?: string | null,
) => {
  const url = parseOrigin(raw);
  if (!url) return;
  if (url.protocol !== "http:" && url.protocol !== "https:") return;

  const protocol = url.protocol.replace(":", "") as "http" | "https";
  const entry = {
    protocol,
    hostname: url.hostname,
    ...(url.port ? { port: url.port } : {}),
    pathname: "/**" as const,
  };

  const exists = patterns!.some(
    (pattern) =>
      pattern.protocol === entry.protocol &&
      pattern.hostname === entry.hostname &&
      (pattern.port ?? "") === (entry.port ?? "") &&
      (pattern.pathname ?? "/**") === entry.pathname,
  );

  if (!exists) patterns!.push(entry);
};

/**
 * next/image requires every absolute storage host here.
 * Profile <img> ignores this; banners/products use next/image and need it.
 */
const storageRemotePatterns = (() => {
  const patterns: NonNullable<NextConfig["images"]>["remotePatterns"] = [
    { protocol: "https", hostname: "avatar.iran.liara.run" },
    { protocol: "https", hostname: "picsum.photos", pathname: "/**" },
    { protocol: "https", hostname: "**.arvanvod.ir", pathname: "/**" },
    { protocol: "https", hostname: "**.arvancloud.ir", pathname: "/**" },
    { protocol: "https", hostname: "**.arvancdn.com", pathname: "/**" },
  ];

  for (const candidate of [
    process.env.NEXT_PUBLIC_STORAGE_URL,
    process.env.API_SERVER_URL,
    apiServerOrigin,
    "http://localhost:3000",
    "http://localhost:5000",
    "http://127.0.0.1:3000",
    "http://127.0.0.1:5000",
    "http://192.168.1.108:3000",
    "http://192.168.1.108:3000",
  ]) {
    pushRemotePattern(patterns, candidate);
  }

  return patterns;
})();

const nextConfig: NextConfig = {
  allowedDevOrigins: ["192.168.1.108"],
  serverExternalPackages: ["tailwindcss", "@tailwindcss/node", "lightningcss"],
  experimental: {
    // Video init waits on Arvan and can exceed the default 30s rewrite proxy.
    proxyTimeout: 120_000,
  },

  async rewrites() {
    return [
      {
        source: "/api/v1/:path*",
        destination: `${apiServerOrigin}/api/v1/:path*`,
      },
      {
        source: "/public/:path*",
        destination: `${apiServerOrigin}/public/:path*`,
      },
    ];
  },
  async redirects() {
    return [
      // Legacy singular / fun paths → /videos/new (keep /user/fun as a live alias page —
      // some clients may still have an old permanent redirect of /videos/new → /user/fun).
      { source: "/video/new", destination: "/videos/new", permanent: false },
      { source: "/fun/user", destination: "/videos/new", permanent: false },
      // Old browse / apply paths → *-suppliers
      {
        source: "/tajhizat",
        destination: "/equipment-suppliers",
        permanent: true,
      },
      {
        source: "/tajhizat/:path*",
        destination: "/equipment-suppliers/:path*",
        permanent: true,
      },
      {
        source: "/inputs",
        destination: "/inputs-suppliers",
        permanent: true,
      },
      {
        source: "/inputs/:path*",
        destination: "/inputs-suppliers/:path*",
        permanent: true,
      },
      {
        source: "/suppliers/request",
        destination: "/product-suppliers/request",
        permanent: true,
      },
      {
        source: "/suppliers/:slug/request",
        destination: "/product-suppliers/:slug/request",
        permanent: true,
      },
      {
        source: "/suppliers/:slug/items/:listingId",
        destination: "/product-suppliers/:slug/items/:listingId",
        permanent: true,
      },
      // Exact feed only — do not catch /suppliers/apply or /suppliers/apply-intro
      {
        source: "/suppliers",
        destination: "/product-suppliers",
        permanent: true,
      },
    ];
  },
  images: {
    dangerouslyAllowLocalIP: true,
    minimumCacheTTL: 60 * 60 * 24 * 30,
    formats: ["image/avif", "image/webp"],
    /** Prefer mobile-first widths; home column is max ~28rem. */
    deviceSizes: [384, 640, 750, 828, 1080],
    imageSizes: [32, 48, 64, 96, 128, 256, 384],
    /** Must list every `quality={…}` used by Image / AppImage call sites. */
    qualities: [55, 60, 70, 75],
    remotePatterns: storageRemotePatterns,
  },
  async headers() {
    return [
      {
        source: "/.well-known/assetlinks.json",
        headers: [
          { key: "Content-Type", value: "application/json" },
          {
            key: "Cache-Control",
            value: "public, max-age=86400, stale-while-revalidate=604800",
          },
        ],
      },
      {
        source: "/manifest.json",
        headers: [
          {
            key: "Content-Type",
            value: "application/manifest+json; charset=utf-8",
          },
          {
            key: "Cache-Control",
            value: "public, max-age=3600, stale-while-revalidate=86400",
          },
        ],
      },
      {
        source: "/public/:path*",
        headers: [
          {
            key: "Cache-Control",
            value: "public, max-age=2592000, stale-while-revalidate=86400",
          },
        ],
      },
      {
        source: "/icons/:path*",
        headers: [
          {
            key: "Cache-Control",
            value: "public, max-age=31536000, immutable",
          },
        ],
      },
      {
        source: "/mobile",
        headers: [
          {
            key: "Permissions-Policy",
            value:
              "geolocation=(self), clipboard-read=(self), clipboard-write=(self), otp-credentials=(self)",
          },
        ],
      },
      {
        source: "/mobile/:path*",
        headers: [
          {
            key: "Permissions-Policy",
            value:
              "geolocation=(self), clipboard-read=(self), clipboard-write=(self), otp-credentials=(self)",
          },
        ],
      },
      {
        source: "/:path*",
        has: [{ type: "cookie", key: "ff_entry_channel", value: "app" }],
        headers: [
          {
            key: "Permissions-Policy",
            value:
              "geolocation=(self), clipboard-read=(self), clipboard-write=(self), otp-credentials=(self)",
          },
        ],
      },
    ];
  },
};

export default withSerwist(nextConfig);

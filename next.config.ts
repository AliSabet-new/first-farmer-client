import type { NextConfig } from "next";

const apiServerOrigin = (() => {
  const raw =
    process.env.API_SERVER_URL ??
    process.env.NEXT_PUBLIC_API_URL ??
    "http://localhost:5000/api/v1";
  try {
    const url = new URL(raw.startsWith("http") ? raw : "http://localhost:5000/api/v1");
    return `${url.protocol}//${url.host}`;
  } catch {
    return "http://localhost:5000";
  }
})();

const nextConfig: NextConfig = {
  reactCompiler: true,
  // Allow HMR when opening the app from the LAN IP (phone / other device).
  allowedDevOrigins: ["192.168.1.2"],
  async rewrites() {
    return [
      {
        source: "/api/v1/:path*",
        destination: `${apiServerOrigin}/api/v1/:path*`,
      },
    ];
  },
  async redirects() {
    return [
      { source: "/fun/user", destination: "/video/new", permanent: true },
      { source: "/videos/new", destination: "/video/new", permanent: false },
    ];
  },
  images: {
    dangerouslyAllowLocalIP: true,
    remotePatterns: [
      {
        protocol: "http",
        hostname: "localhost",
        port: "3000",
        pathname: "/**",
      },
      {
        protocol: "http",
        hostname: "localhost",
        port: "5000",
        pathname: "/**",
      },
      {
        protocol: "https",
        hostname: "avatar.iran.liara.run",
      },
      {
        protocol: "https",
        hostname: "picsum.photos",
        pathname: "/**",
      },
    ],
  },
};

export default nextConfig;

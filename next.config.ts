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
  /* config options here */
  reactCompiler: true,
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
      { source: "/fun", destination: "/news", permanent: true },
      { source: "/fun/news/:id", destination: "/news/:id", permanent: true },
      { source: "/setting/about-us", destination: "/about", permanent: true },
      { source: "/setting/contact", destination: "/contact", permanent: true },
      { source: "/setting/rules", destination: "/rules", permanent: true },
      { source: "/land/rules/hint", destination: "/hints/register-product", permanent: true },
      { source: "/ads/hints", destination: "/hints/register-ad", permanent: true },
      { source: "/hints/diffrents", destination: "/hints/differences", permanent: true },
      { source: "/hints/pay", destination: "/hints/promotions", permanent: true },
      { source: "/statistics", destination: "/analytics", permanent: true },
      { source: "/statistics/chart", destination: "/analytics/chart", permanent: true },
      { source: "/statistics/details", destination: "/analytics/details", permanent: true },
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
        hostname: "picsum.photos",
        pathname: "/**",
      },
    ],
  },
};

export default nextConfig;

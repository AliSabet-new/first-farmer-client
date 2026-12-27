import type { MetadataRoute } from "next";

import { getSiteOriginSync } from "@/lib/seo/site-origin";

export default function robots(): MetadataRoute.Robots {
  const origin = getSiteOriginSync();

  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: [
          "/admin",
          "/admin/",
          "/profile",
          "/profile/",
          "/auth",
          "/auth/",
          "/me",
          "/me/",
          "/chats",
          "/chats/",
          "/chat",
          "/chat/",
          "/notifications",
          "/notifications/",
          "/support",
          "/support/",
          "/products/new",
          "/ads/new",
          "/videos/new",
          "/video/new",
          "/create",
          "/mobile",
          "/sabt",
          "/verify",
          "/user/fun",
          "/supplier-products",
          "/supplier-products/",
          "/product-suppliers/apply",
          "/product-suppliers/request",
          "/inputs-suppliers/apply",
          "/inputs-suppliers/request",
          "/equipment-suppliers/apply",
          "/equipment-suppliers/request",
          "/suppliers/apply",
          "/suppliers/apply-intro",
          "/service-providers/apply-intro",
          "/services/drone/apply",
          "/services/combine/apply",
          "/services/lab/apply",
          "/services/drone/request",
          "/services/combine/request",
          "/services/lab/request",
          "/serwist",
          "/serwist/",
          "/~offline",
          "/api",
          "/api/",
        ],
      },
    ],
    sitemap: `${origin}/sitemap.xml`,
    host: origin.replace(/^https?:\/\//, ""),
  };
}

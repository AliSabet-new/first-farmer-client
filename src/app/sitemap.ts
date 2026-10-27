import type { MetadataRoute } from "next";

import {
  STATIC_SITEMAP_HUBS,
  collectDynamicSitemapEntries,
} from "@/lib/seo/sitemap-data";
import { getSiteOriginSync } from "@/lib/seo/site-origin";

export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const origin = getSiteOriginSync();

  let dynamicEntries: Awaited<ReturnType<typeof collectDynamicSitemapEntries>> = [];
  try {
    dynamicEntries = await collectDynamicSitemapEntries();
  } catch {
    dynamicEntries = [];
  }

  return [...STATIC_SITEMAP_HUBS, ...dynamicEntries].map((entry) => ({
    url: `${origin}${entry.path}`,
    lastModified: entry.lastModified ? new Date(entry.lastModified) : undefined,
    changeFrequency: entry.changeFrequency,
    priority: entry.priority,
  }));
}

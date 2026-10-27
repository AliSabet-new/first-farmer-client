import { getApiBase, getSiteOriginSync } from "@/lib/seo/site-origin";

const FEED_LIMIT = 50;
const MAX_PAGES = 20;
const FETCH_TIMEOUT_MS = 8_000;

type Pagination = {
  hasNextPage?: boolean;
  totalPages?: number;
};

type PaginatedEnvelope<T> = {
  data?: {
    data?: T[];
    pagination?: Pagination;
  };
};

async function fetchJson<T>(url: string): Promise<T | null> {
  try {
    const response = await fetch(url, {
      method: "GET",
      headers: { Accept: "application/json" },
      next: { revalidate: 3600 },
      signal: AbortSignal.timeout(FETCH_TIMEOUT_MS),
    });
    if (!response.ok) return null;
    return (await response.json()) as T;
  } catch {
    return null;
  }
}

async function collectPaginatedIds<T extends { id: number; publishedAt?: string | null; createdAt?: string | null; updatedAt?: string | null }>(
  buildUrl: (page: number) => string,
): Promise<Array<{ id: number; lastModified?: string }>> {
  const results: Array<{ id: number; lastModified?: string }> = [];

  for (let page = 0; page < MAX_PAGES; page += 1) {
    const json = await fetchJson<PaginatedEnvelope<T>>(buildUrl(page));
    const items = json?.data?.data ?? [];
    if (items.length === 0) break;

    for (const item of items) {
      if (!Number.isFinite(item.id) || item.id <= 0) continue;
      const lastModified = item.updatedAt || item.publishedAt || item.createdAt || undefined;
      results.push({ id: item.id, lastModified: lastModified ?? undefined });
    }

    const pagination = json?.data?.pagination;
    if (!pagination?.hasNextPage) break;
    if (
      typeof pagination.totalPages === "number" &&
      page + 1 >= pagination.totalPages
    ) {
      break;
    }
  }

  return results;
}

async function collectPaginatedSlugs<T extends { slug?: string | null; publishedAt?: string | null; createdAt?: string | null; updatedAt?: string | null }>(
  buildUrl: (page: number) => string,
): Promise<Array<{ slug: string; lastModified?: string }>> {
  const results: Array<{ slug: string; lastModified?: string }> = [];
  const seen = new Set<string>();

  for (let page = 0; page < MAX_PAGES; page += 1) {
    const json = await fetchJson<PaginatedEnvelope<T> | { data?: T[] | { data?: T[]; pagination?: Pagination } }>(
      buildUrl(page),
    );

    let items: T[] = [];
    let pagination: Pagination | undefined;

    if (json && "data" in json && json.data) {
      if (Array.isArray(json.data)) {
        items = json.data;
      } else if (Array.isArray(json.data.data)) {
        items = json.data.data;
        pagination = json.data.pagination;
      }
    }

    if (items.length === 0) break;

    for (const item of items) {
      const slug = item.slug?.trim();
      if (!slug || seen.has(slug)) continue;
      seen.add(slug);
      const lastModified = item.updatedAt || item.publishedAt || item.createdAt || undefined;
      results.push({ slug, lastModified: lastModified ?? undefined });
    }

    if (!pagination?.hasNextPage) {
      // Directory endpoints may return a flat array without pagination.
      if (!pagination && items.length < FEED_LIMIT) break;
      if (!pagination) break;
    }
    if (
      typeof pagination?.totalPages === "number" &&
      page + 1 >= pagination.totalPages
    ) {
      break;
    }
  }

  return results;
}

export type SitemapEntry = {
  path: string;
  lastModified?: string | Date;
  changeFrequency?: "always" | "hourly" | "daily" | "weekly" | "monthly" | "yearly" | "never";
  priority?: number;
};

export const STATIC_SITEMAP_HUBS: SitemapEntry[] = [
  { path: "/", changeFrequency: "daily", priority: 1 },
  { path: "/products", changeFrequency: "hourly", priority: 0.9 },
  { path: "/ads", changeFrequency: "hourly", priority: 0.9 },
  { path: "/ads/list", changeFrequency: "hourly", priority: 0.8 },
  { path: "/products/special-sales", changeFrequency: "daily", priority: 0.7 },
  { path: "/ads/special-sales", changeFrequency: "daily", priority: 0.7 },
  { path: "/product-suppliers", changeFrequency: "daily", priority: 0.85 },
  { path: "/inputs-suppliers", changeFrequency: "daily", priority: 0.85 },
  { path: "/equipment-suppliers", changeFrequency: "daily", priority: 0.85 },
  { path: "/service-providers", changeFrequency: "daily", priority: 0.85 },
  { path: "/blog", changeFrequency: "daily", priority: 0.8 },
  { path: "/contact", changeFrequency: "monthly", priority: 0.6 },
  { path: "/download", changeFrequency: "monthly", priority: 0.6 },
  { path: "/about", changeFrequency: "monthly", priority: 0.5 },
  { path: "/prices", changeFrequency: "daily", priority: 0.7 },
  { path: "/rules", changeFrequency: "yearly", priority: 0.4 },
  { path: "/map", changeFrequency: "weekly", priority: 0.5 },
  { path: "/videos", changeFrequency: "daily", priority: 0.5 },
  { path: "/hints", changeFrequency: "weekly", priority: 0.4 },
];

export async function collectDynamicSitemapEntries(): Promise<SitemapEntry[]> {
  const origin = getSiteOriginSync();
  const apiBase = await getApiBase(origin);
  const entries: SitemapEntry[] = [];

  const [products, ads, posts, productSuppliers, inputsSuppliers, equipmentSuppliers, serviceProviders] =
    await Promise.all([
      collectPaginatedIds<{ id: number; publishedAt?: string | null; createdAt?: string | null }>(
        (page) => `${apiBase}/owner-products?page=${page}&limit=${FEED_LIMIT}`,
      ),
      collectPaginatedIds<{ id: number; publishedAt?: string | null; createdAt?: string | null }>(
        (page) => `${apiBase}/classified-listings?page=${page}&limit=${FEED_LIMIT}`,
      ),
      collectPaginatedIds<{ id: number; publishedAt?: string | null; createdAt?: string | null }>(
        (page) => `${apiBase}/blog/posts?page=${page}&limit=${FEED_LIMIT}`,
      ),
      collectPaginatedSlugs((page) => `${apiBase}/product-suppliers?page=${page}&limit=${FEED_LIMIT}`),
      collectPaginatedSlugs((page) => `${apiBase}/inputs-suppliers?page=${page}&limit=${FEED_LIMIT}`),
      collectPaginatedSlugs((page) => `${apiBase}/equipment-suppliers?page=${page}&limit=${FEED_LIMIT}`),
      collectPaginatedSlugs(
        (page) => `${apiBase}/service-providers?page=${page}&limit=${FEED_LIMIT}`,
      ),
    ]);

  for (const item of products) {
    entries.push({
      path: `/products/${item.id}`,
      lastModified: item.lastModified,
      changeFrequency: "daily",
      priority: 0.7,
    });
  }
  for (const item of ads) {
    entries.push({
      path: `/ads/${item.id}`,
      lastModified: item.lastModified,
      changeFrequency: "daily",
      priority: 0.7,
    });
  }
  for (const item of posts) {
    entries.push({
      path: `/blog/${item.id}`,
      lastModified: item.lastModified,
      changeFrequency: "weekly",
      priority: 0.65,
    });
  }
  for (const item of productSuppliers) {
    entries.push({
      path: `/product-suppliers/${encodeURIComponent(item.slug)}`,
      lastModified: item.lastModified,
      changeFrequency: "weekly",
      priority: 0.75,
    });
  }
  for (const item of inputsSuppliers) {
    entries.push({
      path: `/inputs-suppliers/${encodeURIComponent(item.slug)}`,
      lastModified: item.lastModified,
      changeFrequency: "weekly",
      priority: 0.75,
    });
  }
  for (const item of equipmentSuppliers) {
    entries.push({
      path: `/equipment-suppliers/${encodeURIComponent(item.slug)}`,
      lastModified: item.lastModified,
      changeFrequency: "weekly",
      priority: 0.75,
    });
  }
  for (const item of serviceProviders) {
    entries.push({
      path: `/service-providers/${encodeURIComponent(item.slug)}`,
      lastModified: item.lastModified,
      changeFrequency: "weekly",
      priority: 0.75,
    });
  }

  return entries;
}

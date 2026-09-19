import { headers } from "next/headers";

import { API_URL, STORAGE_URL } from "@/constants";
import { plainTextFromArticleBody } from "@/features/articles/utils/article-body-html.utils";
import { resolveBlogMediaUrl } from "@/features/blog/api/blog.utils";
import type { BlogPostApiResponse } from "@/features/blog/api/blog.types";

const APP_NAME = "اول‌کشاورز";
const DEFAULT_ORIGIN = "https://avalkeshavarz.ir";

export type BlogPostMetadataSource = {
  id: number;
  title: string;
  description: string;
  coverImageUrl: string | null;
  publishedAt: string | null;
  authorName: string | null;
};

const truncate = (value: string, max: number) => {
  const trimmed = value.trim().replace(/\s+/g, " ");
  if (trimmed.length <= max) return trimmed;
  return `${trimmed.slice(0, max - 1).trimEnd()}…`;
};

export async function getAppOrigin(): Promise<string> {
  const fromEnv =
    process.env.NEXT_PUBLIC_APP_URL?.replace(/\/$/, "") ||
    process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "");
  if (fromEnv) return fromEnv;

  try {
    const h = await headers();
    const host = h.get("x-forwarded-host") ?? h.get("host");
    if (host) {
      const proto =
        h.get("x-forwarded-proto") ??
        (host.includes("localhost") || host.startsWith("127.") ? "http" : "https");
      return `${proto}://${host}`;
    }
  } catch {
    // headers() unavailable outside a request
  }

  return DEFAULT_ORIGIN;
}

async function resolveApiBase(origin: string): Promise<string> {
  const configured =
    process.env.API_SERVER_URL?.replace(/\/$/, "") ||
    API_URL?.replace(/\/$/, "") ||
    "/api/v1";

  if (configured.startsWith("http://") || configured.startsWith("https://")) {
    return configured;
  }

  const path = configured.startsWith("/") ? configured : `/${configured}`;
  return `${origin}${path}`;
}

/** Ensure OG images are absolute (WhatsApp/Telegram require this). */
export function toAbsoluteMediaUrl(value: string | null | undefined, origin: string): string | null {
  const resolved = resolveBlogMediaUrl(value);
  if (!resolved) return null;
  if (resolved.startsWith("http://") || resolved.startsWith("https://")) return resolved;
  if (resolved.startsWith("//")) return `https:${resolved}`;
  if (STORAGE_URL?.startsWith("http")) {
    return `${STORAGE_URL.replace(/\/$/, "")}${resolved.startsWith("/") ? resolved : `/${resolved}`}`;
  }
  return `${origin}${resolved.startsWith("/") ? resolved : `/${resolved}`}`;
}

export async function getBlogPostForMetadata(
  postId: number,
): Promise<BlogPostMetadataSource | null> {
  if (!Number.isFinite(postId) || postId <= 0) return null;

  const origin = await getAppOrigin();
  const apiBase = await resolveApiBase(origin);

  try {
    const response = await fetch(`${apiBase}/blog/posts/${postId}`, {
      method: "GET",
      headers: { Accept: "application/json" },
      next: { revalidate: 120 },
    });

    if (!response.ok) return null;

    const json = (await response.json()) as BlogPostApiResponse;
    const data = json.data;
    if (!data) return null;

    const excerpt = data.excerpt?.trim() || "";
    const bodyText = plainTextFromArticleBody(data.body);
    const description =
      excerpt ||
      truncate(bodyText, 180) ||
      `${APP_NAME} — مجله و مقالات کشاورزی`;

    return {
      id: data.id,
      title: data.title?.trim() || "مقاله",
      description: truncate(description, 200),
      coverImageUrl: toAbsoluteMediaUrl(data.coverImagePath, origin),
      publishedAt: data.publishedAt,
      authorName: data.authorName?.trim() || null,
    };
  } catch {
    return null;
  }
}

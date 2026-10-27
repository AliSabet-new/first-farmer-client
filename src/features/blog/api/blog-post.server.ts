import { plainTextFromArticleBody } from "@/features/articles/utils/article-body-html.utils";
import { resolveBlogMediaUrl } from "@/features/blog/api/blog.utils";
import type { BlogPostApiResponse } from "@/features/blog/api/blog.types";
import {
  APP_NAME,
  getApiBase,
  getAppOrigin,
  toAbsoluteMediaUrl,
  truncateText,
} from "@/lib/seo/site-origin";

export type BlogPostMetadataSource = {
  id: number;
  title: string;
  description: string;
  coverImageUrl: string | null;
  publishedAt: string | null;
  authorName: string | null;
};

export { getAppOrigin };

/** Blog-specific absolute URL (resolve relative paths via blog media helper first). */
export function toAbsoluteBlogMediaUrl(
  value: string | null | undefined,
  origin: string,
): string | null {
  return toAbsoluteMediaUrl(resolveBlogMediaUrl(value), origin);
}

export async function getBlogPostForMetadata(
  postId: number,
): Promise<BlogPostMetadataSource | null> {
  if (!Number.isFinite(postId) || postId <= 0) return null;

  const origin = await getAppOrigin();
  const apiBase = await getApiBase(origin);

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
      truncateText(bodyText, 180) ||
      `${APP_NAME} — مجله و مقالات کشاورزی`;

    return {
      id: data.id,
      title: data.title?.trim() || "مقاله",
      description: truncateText(description, 200),
      coverImageUrl: toAbsoluteBlogMediaUrl(data.coverImagePath, origin),
      publishedAt: data.publishedAt,
      authorName: data.authorName?.trim() || null,
    };
  } catch {
    return null;
  }
}

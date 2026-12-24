import type { BlogPostItem, BlogTagApiItem } from "@/features/blog/api/blog.types";
import { blogPostDetailPath, blogTagPath } from "@/features/blog/api/blog.utils";

const nameOf = (tag: BlogTagApiItem) => tag.name?.toLowerCase() ?? "";

export const isNewsTag = (tag: Pick<BlogTagApiItem, "slug" | "name">) => {
  const slug = tag.slug?.toLowerCase() ?? "";
  const name = tag.name?.toLowerCase() ?? "";
  return slug.includes("khabar") || slug.includes("news") || name.includes("خبر");
};

export const isPodcastTag = (tag: Pick<BlogTagApiItem, "slug" | "name">) => {
  const slug = tag.slug?.toLowerCase() ?? "";
  const name = tag.name?.toLowerCase() ?? "";
  return slug.includes("podcast") || name.includes("پادکست");
};

export const isPodcastPost = (post: BlogPostItem) =>
  Boolean(post.audioUrl) ||
  Boolean(post.podcastGroupId) ||
  post.tags.some((tag) => isPodcastTag(tag));

export const isExperienceTag = (tag: BlogTagApiItem) => {
  const slug = tag.slug?.toLowerCase() ?? "";
  const name = nameOf(tag);
  return slug.includes("experience") || slug.includes("tajrobe") || name.includes("تجربه");
};

export const sortMagazineTags = (tags: BlogTagApiItem[]) =>
  [...tags].sort((a, b) => {
    const sortDiff = (b.sortOrder ?? 0) - (a.sortOrder ?? 0);
    if (sortDiff !== 0) return sortDiff;
    const boldDiff = Number(Boolean(b.isBold)) - Number(Boolean(a.isBold));
    if (boldDiff !== 0) return boldDiff;
    return (b.postCount ?? 0) - (a.postCount ?? 0);
  });

export const sortStoryTags = (tags: BlogTagApiItem[]) =>
  [...tags].sort((a, b) => {
    const todayDiff = (b.todayCount ?? 0) - (a.todayCount ?? 0);
    if (todayDiff !== 0) return todayDiff;
    return (b.postCount ?? 0) - (a.postCount ?? 0);
  });

export const pickNewsTag = (tags: BlogTagApiItem[]) =>
  tags.find(isNewsTag) ?? tags[0] ?? null;

export const pickExperienceTag = (tags: BlogTagApiItem[]) =>
  tags.find(isExperienceTag) ?? null;

export const pickPodcastTag = (tags: BlogTagApiItem[]) =>
  tags.find(isPodcastTag) ?? null;

/** Tags shown in the 2-col grid — excludes experience/wide + podcast hero slots (news stays). */
export const gridMagazineTags = (
  tags: BlogTagApiItem[],
  reserved: BlogTagApiItem[],
) => {
  const reservedIds = new Set(reserved.map((tag) => tag.id));
  return sortMagazineTags(tags).filter(
    (tag) => !reservedIds.has(tag.id) && !isPodcastTag(tag) && (tag.postCount ?? 0) > 0,
  );
};

/** Magazine home cards: podcast → article detail; all other tags (incl. news) → tag list. */
export const blogMagazinePostClickPath = (
  post: BlogPostItem,
  tag: Pick<BlogTagApiItem, "slug" | "name">,
) => {
  const tagLike = { ...tag, id: 0, postCount: 0 } as BlogTagApiItem;
  if (isPodcastTag(tagLike)) {
    return blogPostDetailPath(post.id);
  }
  return blogTagPath(tag.slug);
};

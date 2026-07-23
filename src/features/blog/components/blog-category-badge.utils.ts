import type { BlogPostItem } from "@/features/blog/api/blog.types";

export type BlogCategoryBadgeTone =
  | "news"
  | "video"
  | "tutorial"
  | "experience"
  | "analysis"
  | "default";

const BADGE_CLASS: Record<BlogCategoryBadgeTone, string> = {
  news: "bg-emerald-600 text-white",
  video: "bg-sky-600 text-white",
  tutorial: "bg-violet-600 text-white",
  experience: "bg-orange-500 text-white",
  analysis: "bg-teal-600 text-white",
  default: "bg-gray-700 text-white",
};

export const getBlogCategoryLabel = (post: Pick<BlogPostItem, "categoryName" | "tags">) => {
  const fromCategory = post.categoryName?.trim();
  if (fromCategory) return fromCategory;
  return post.tags[0]?.name?.trim() || null;
};

export const resolveBlogCategoryTone = (label: string | null | undefined): BlogCategoryBadgeTone => {
  if (!label) return "default";
  const value = label.trim().toLowerCase();

  if (value.includes("ویدیو") || value.includes("ویدئو") || value.includes("video")) return "video";
  if (value.includes("آموزش") || value.includes("tutorial")) return "tutorial";
  if (value.includes("تجربه") || value.includes("experience")) return "experience";
  if (value.includes("تحلیل") || value.includes("بازار") || value.includes("analysis")) {
    return "analysis";
  }
  if (value.includes("خبر") || value.includes("news")) return "news";

  return "default";
};

export const blogCategoryBadgeClassName = (tone: BlogCategoryBadgeTone) => BADGE_CLASS[tone];

export const isBlogVideoPost = (post: Pick<BlogPostItem, "categoryName" | "tags">) => {
  if (resolveBlogCategoryTone(getBlogCategoryLabel(post)) === "video") return true;
  return post.tags.some((tag) => {
    const slug = tag.slug?.toLowerCase() ?? "";
    const name = tag.name?.toLowerCase() ?? "";
    return (
      slug.includes("video") ||
      name.includes("ویدیو") ||
      name.includes("ویدئو") ||
      name.includes("video")
    );
  });
};

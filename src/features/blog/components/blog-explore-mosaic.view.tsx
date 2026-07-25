"use client";

import { useMemo } from "react";

import type { BlogTagApiItem } from "@/features/blog/api/blog.types";
import { resolveBlogCategoryTone } from "@/features/blog/components/blog-category-badge.utils";
import { BlogExploreTile } from "@/features/blog/components/blog-explore-tile.view";

type BlogExploreMosaicProps = {
  tags: BlogTagApiItem[];
};

type TileVariant = "hero" | "square" | "banner";

type LayoutItem = {
  tag: BlogTagApiItem;
  variant: TileVariant;
  priority: boolean;
};

const isVideoTag = (tag: BlogTagApiItem) => {
  if (resolveBlogCategoryTone(tag.name) === "video") return true;
  const slug = tag.slug?.toLowerCase() ?? "";
  const name = tag.name?.toLowerCase() ?? "";
  return (
    slug.includes("video") ||
    name.includes("ویدیو") ||
    name.includes("ویدئو") ||
    name.includes("video")
  );
};

/** Instagram explore block: large tile + 2 side tiles + 3 bottom tiles. */
const layoutExploreBlock = (
  tags: BlogTagApiItem[],
  startPriority = false,
): LayoutItem[] => {
  const items: LayoutItem[] = [];

  for (let i = 0; i < tags.length; ) {
    const remaining = tags.length - i;

    if (remaining >= 6) {
      items.push(
        { tag: tags[i]!, variant: "hero", priority: startPriority && i === 0 },
        { tag: tags[i + 1]!, variant: "square", priority: startPriority && i === 0 },
        { tag: tags[i + 2]!, variant: "square", priority: false },
        { tag: tags[i + 3]!, variant: "square", priority: false },
        { tag: tags[i + 4]!, variant: "square", priority: false },
        { tag: tags[i + 5]!, variant: "square", priority: false },
      );
      i += 6;
      continue;
    }

    // Leftover: keep a hole-free row of squares
    while (i < tags.length) {
      items.push({
        tag: tags[i]!,
        variant: "square",
        priority: startPriority && i === 0,
      });
      i += 1;
    }
  }

  return items;
};

const MosaicGrid = ({ items }: { items: LayoutItem[] }) => {
  if (items.length === 0) return null;

  return (
    <div className="grid grid-cols-3 gap-[2px] bg-white">
      {items.map(({ tag, variant, priority }) => (
        <BlogExploreTile
          key={tag.id}
          tag={tag}
          variant={variant}
          priority={priority}
        />
      ))}
    </div>
  );
};

/** Instagram-style explore mosaic for topics. */
export const BlogExploreMosaic = ({ tags }: BlogExploreMosaicProps) => {
  const { top, banners, bottom } = useMemo(() => {
    const videoTags: BlogTagApiItem[] = [];
    const otherTags: BlogTagApiItem[] = [];

    for (const tag of tags) {
      if (isVideoTag(tag)) videoTags.push(tag);
      else otherTags.push(tag);
    }

    const mid = Math.floor(otherTags.length / 2);

    return {
      top: layoutExploreBlock(otherTags.slice(0, mid), true),
      banners: videoTags.map((tag, index) => ({
        tag,
        variant: "banner" as const,
        // Full-width video banners are frequent LCP candidates on /blog.
        priority: index === 0,
      })),
      bottom: layoutExploreBlock(otherTags.slice(mid), false),
    };
  }, [tags]);

  return (
    <div className="flex flex-col gap-[2px] bg-white">
      <MosaicGrid items={top} />

      {banners.map(({ tag, priority }) => (
        <BlogExploreTile
          key={tag.id}
          tag={tag}
          variant="banner"
          priority={priority}
        />
      ))}

      <MosaicGrid items={bottom} />
    </div>
  );
};

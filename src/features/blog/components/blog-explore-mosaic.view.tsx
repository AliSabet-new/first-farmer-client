"use client";

import { useMemo } from "react";

import type { BlogTagApiItem, BlogTagDisplayStyle } from "@/features/blog/api/blog.types";
import { resolveBlogCategoryTone } from "@/features/blog/components/blog-category-badge.utils";
import { BlogExploreTile } from "@/features/blog/components/blog-explore-tile.view";

type BlogExploreMosaicProps = {
  tags: BlogTagApiItem[];
};

/**
 * Fixed forever layout (7 tiles):
 * 1 full-width banner → 1 big hero + 2 side squares → 3 normal squares.
 */
const TILE_GAP = "gap-1.5";

const styleOf = (tag: BlogTagApiItem): BlogTagDisplayStyle => {
  if (tag.displayStyle && tag.displayStyle !== "AUTO") return tag.displayStyle;
  if (tag.isBold) return "BOLD";
  return "AUTO";
};

const isVideoHeuristic = (tag: BlogTagApiItem) => {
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

const sortTags = (tags: BlogTagApiItem[]) =>
  [...tags].sort((a, b) => {
    const sortDiff = (b.sortOrder ?? 0) - (a.sortOrder ?? 0);
    if (sortDiff !== 0) return sortDiff;
    const boldDiff =
      Number(styleOf(b) === "BOLD" || b.isBold) -
      Number(styleOf(a) === "BOLD" || a.isBold);
    if (boldDiff !== 0) return boldDiff;
    return (b.postCount ?? 0) - (a.postCount ?? 0);
  });

const pickAndRemove = (
  pool: BlogTagApiItem[],
  predicate: (tag: BlogTagApiItem) => boolean,
): BlogTagApiItem | null => {
  const index = pool.findIndex(predicate);
  if (index < 0) return null;
  const [tag] = pool.splice(index, 1);
  return tag ?? null;
};

type FixedLayout = {
  banner: BlogTagApiItem | null;
  hero: BlogTagApiItem | null;
  sides: BlogTagApiItem[];
  bottom: BlogTagApiItem[];
};

/** Assign up to 7 tags into the fixed mosaic roles. */
const buildFixedLayout = (tags: BlogTagApiItem[]): FixedLayout => {
  const pool = sortTags(tags);

  const banner =
    pickAndRemove(
      pool,
      (tag) => styleOf(tag) === "BANNER" || (styleOf(tag) === "AUTO" && isVideoHeuristic(tag)),
    ) ?? pickAndRemove(pool, () => true);

  const hero =
    pickAndRemove(pool, (tag) => styleOf(tag) === "BOLD" || Boolean(tag.isBold)) ??
    pickAndRemove(pool, () => true);

  const sides = pool.splice(0, 2);
  const bottom = pool.splice(0, 3);

  return { banner, hero, sides, bottom };
};

export const BlogExploreMosaic = ({ tags }: BlogExploreMosaicProps) => {
  const layout = useMemo(() => buildFixedLayout(tags), [tags]);

  if (tags.length === 0) return null;

  const { banner, hero, sides, bottom } = layout;
  const hasHeroRow = Boolean(hero) || sides.length > 0;

  return (
    <div className={`flex w-full flex-col ${TILE_GAP} bg-[#f4f5f7]`}>
      {banner ? (
        <BlogExploreTile tag={banner} variant="banner" priority />
      ) : null}

      {hasHeroRow ? (
        <div
          className={`grid aspect-3/2 w-full grid-cols-[2fr_1fr] grid-rows-2 ${TILE_GAP}`}
        >
          {hero ? (
            <div className="row-span-2 min-h-0">
              <BlogExploreTile tag={hero} variant="hero" priority fill />
            </div>
          ) : (
            <div className="row-span-2 min-h-0" />
          )}
          {sides.map((tag, index) => (
            <div key={tag.id} className="min-h-0">
              <BlogExploreTile
                tag={tag}
                variant="square"
                priority={index === 0 && !banner}
                fill
              />
            </div>
          ))}
        </div>
      ) : null}

      {bottom.length > 0 ? (
        <div className={`grid w-full grid-cols-3 ${TILE_GAP}`}>
          {bottom.map((tag) => (
            <BlogExploreTile key={tag.id} tag={tag} variant="square" />
          ))}
        </div>
      ) : null}
    </div>
  );
};

"use client";

import { useMemo } from "react";

import type { BlogTagApiItem, BlogTagDisplayStyle } from "@/features/blog/api/blog.types";
import { resolveBlogCategoryTone } from "@/features/blog/components/blog-category-badge.utils";
import { BlogExploreTile } from "@/features/blog/components/blog-explore-tile.view";
import { cn } from "@/lib/utils";

type BlogExploreMosaicProps = {
  tags: BlogTagApiItem[];
};

type TileVariant = "hero" | "square" | "banner";

type LayoutItem = {
  tag: BlogTagApiItem;
  variant: TileVariant;
  priority: boolean;
  /** Flip hero to the left column (LTR visual / RTL start). */
  heroEnd?: boolean;
};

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

/**
 * Classic Instagram explore unit (3-col grid):
 * hero spans 2×2, two squares beside it, three squares under.
 * Prefer admin BOLD tags as the hero when available.
 */
const buildExploreBlock = (
  pool: BlogTagApiItem[],
  flipHero: boolean,
  priority: boolean,
): { items: LayoutItem[]; rest: BlogTagApiItem[] } | null => {
  if (pool.length < 6) return null;

  const boldIndex = pool.findIndex((tag) => styleOf(tag) === "BOLD" || tag.isBold);
  const heroTag = boldIndex >= 0 ? pool[boldIndex]! : pool[0]!;
  const restPool = pool.filter((tag) => tag.id !== heroTag.id);
  const sides = restPool.slice(0, 2);
  const bottom = restPool.slice(2, 5);
  const rest = restPool.slice(5);

  return {
    items: [
      { tag: heroTag, variant: "hero", priority, heroEnd: flipHero },
      { tag: sides[0]!, variant: "square", priority },
      { tag: sides[1]!, variant: "square", priority: false },
      { tag: bottom[0]!, variant: "square", priority: false },
      { tag: bottom[1]!, variant: "square", priority: false },
      { tag: bottom[2]!, variant: "square", priority: false },
    ],
    rest,
  };
};

/** Compact 2-row block: hero + 2 side squares (no holes). */
const buildCompactHeroBlock = (
  pool: BlogTagApiItem[],
  flipHero: boolean,
  priority: boolean,
): { items: LayoutItem[]; rest: BlogTagApiItem[] } | null => {
  if (pool.length < 3) return null;

  const boldIndex = pool.findIndex((tag) => styleOf(tag) === "BOLD" || tag.isBold);
  const heroTag = boldIndex >= 0 ? pool[boldIndex]! : pool[0]!;
  const restPool = pool.filter((tag) => tag.id !== heroTag.id);
  const sides = restPool.slice(0, 2);
  const rest = restPool.slice(2);

  return {
    items: [
      { tag: heroTag, variant: "hero", priority, heroEnd: flipHero },
      { tag: sides[0]!, variant: "square", priority },
      { tag: sides[1]!, variant: "square", priority: false },
    ],
    rest,
  };
};

const ExploreBlock = ({ items }: { items: LayoutItem[] }) => {
  const hero = items.find((item) => item.variant === "hero");
  const squares = items.filter((item) => item.variant === "square");

  if (!hero) {
    return (
      <div className="grid grid-cols-3 gap-[2px]">
        {squares.map((item) => (
          <BlogExploreTile
            key={item.tag.id}
            tag={item.tag}
            variant="square"
            priority={item.priority}
          />
        ))}
      </div>
    );
  }

  const side = squares.slice(0, 2);
  const bottom = squares.slice(2);
  const flip = Boolean(hero.heroEnd);

  return (
    <div className="flex flex-col gap-[2px]">
      <div
        className={cn(
          "grid aspect-[3/2] grid-cols-[2fr_1fr] grid-rows-2 gap-[2px]",
          flip && "[direction:ltr]",
        )}
      >
        <div className="row-span-2 min-h-0">
          <BlogExploreTile
            tag={hero.tag}
            variant="hero"
            priority={hero.priority}
            fill
          />
        </div>
        {side.map((item) => (
          <div key={item.tag.id} className="min-h-0">
            <BlogExploreTile
              tag={item.tag}
              variant="square"
              priority={item.priority}
              fill
            />
          </div>
        ))}
      </div>
      {bottom.length > 0 ? (
        <div className="grid grid-cols-3 gap-[2px]">
          {bottom.map((item) => (
            <BlogExploreTile
              key={item.tag.id}
              tag={item.tag}
              variant="square"
              priority={false}
            />
          ))}
        </div>
      ) : null}
    </div>
  );
};

const SquareRow = ({ tags, priority = false }: { tags: BlogTagApiItem[]; priority?: boolean }) => {
  if (tags.length === 0) return null;
  return (
    <div className="grid grid-cols-3 gap-[2px]">
      {tags.map((tag, index) => (
        <BlogExploreTile
          key={tag.id}
          tag={tag}
          variant="square"
          priority={priority && index === 0}
        />
      ))}
    </div>
  );
};

/** Instagram-style explore mosaic with hole-free blocks + admin BOLD/BANNER control. */
export const BlogExploreMosaic = ({ tags }: BlogExploreMosaicProps) => {
  const sections = useMemo(() => {
    const ordered = sortTags(tags);

    const banners: BlogTagApiItem[] = [];
    const gridPool: BlogTagApiItem[] = [];

    for (const tag of ordered) {
      const style = styleOf(tag);
      if (style === "BANNER" || (style === "AUTO" && isVideoHeuristic(tag))) {
        banners.push(tag);
      } else {
        gridPool.push(tag);
      }
    }

    const blocks: LayoutItem[][] = [];
    let pool = gridPool;
    let flip = false;
    let first = true;

    while (pool.length >= 6) {
      const built = buildExploreBlock(pool, flip, first);
      if (!built) break;
      blocks.push(built.items);
      pool = built.rest;
      flip = !flip;
      first = false;
    }

    // One compact hero block if we still have a BOLD tag + 2 companions
    if (pool.length >= 3 && pool.some((tag) => styleOf(tag) === "BOLD" || tag.isBold)) {
      const built = buildCompactHeroBlock(pool, flip, first);
      if (built) {
        blocks.push(built.items);
        pool = built.rest;
        first = false;
      }
    } else if (pool.length >= 3 && blocks.length === 0) {
      // No admin bold yet — still show one hero so the page doesn't look flat
      const built = buildCompactHeroBlock(pool, false, true);
      if (built) {
        blocks.push(built.items);
        pool = built.rest;
        first = false;
      }
    }

    return { blocks, leftovers: pool, banners, first };
  }, [tags]);

  if (tags.length === 0) return null;

  return (
    <div className="flex flex-col gap-[2px] bg-white">
      {sections.blocks.map((items, index) => (
        <ExploreBlock key={`block-${items[0]?.tag.id ?? index}`} items={items} />
      ))}

      {sections.banners.map((tag, index) => (
        <BlogExploreTile
          key={tag.id}
          tag={tag}
          variant="banner"
          priority={sections.blocks.length === 0 && index === 0}
        />
      ))}

      <SquareRow tags={sections.leftovers} priority={sections.blocks.length === 0} />
    </div>
  );
};

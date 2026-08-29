"use client";

import { useMemo } from "react";

import { Shimmer } from "@/components/ui/shimmer";

import { useBlogLatestByTags } from "@/features/blog/api/use-blog-latest-by-tags.api";
import { useBlogSpotlight } from "@/features/blog/api/use-blog-spotlight.api";
import type { BlogTagApiItem } from "@/features/blog/api/blog.types";
import {
  gridMagazineTags,
  isNewsTag,
  isPodcastTag,
  pickExperienceTag,
  pickNewsTag,
  sortMagazineTags,
} from "@/features/blog/blog-tag.helpers";
import { BlogMagazineGridCard } from "@/features/blog/components/blog-magazine-grid-card.view";
import { BlogMagazineHeader } from "@/features/blog/components/blog-magazine-header.view";
import { BlogMagazineHero } from "@/features/blog/components/blog-magazine-hero.view";
import { BlogMagazineWideCard } from "@/features/blog/components/blog-magazine-wide-card.view";
import { BlogPodcastRow } from "@/features/blog/components/blog-podcast-row.view";
import { BlogTagFilterStrip } from "@/features/blog/components/blog-tag-filter-strip.view";

type BlogMagazineFeedProps = {
  tags: BlogTagApiItem[];
  onSelectTag: (slug: string) => void;
  onAllTopics?: () => void;
};

export const BlogMagazineFeed = ({
  tags,
  onSelectTag,
  onAllTopics,
}: BlogMagazineFeedProps) => {
  const newsTag = useMemo(() => pickNewsTag(tags), [tags]);
  const experienceTag = useMemo(() => pickExperienceTag(tags), [tags]);
  const wideTag = useMemo(() => {
    if (experienceTag) return experienceTag;
    return (
      sortMagazineTags(tags).find(
        (tag) =>
          !isNewsTag(tag) &&
          !isPodcastTag(tag) &&
          tag.id !== newsTag?.id &&
          (tag.postCount ?? 0) > 0,
      ) ?? null
    );
  }, [tags, experienceTag, newsTag]);

  const { spotlight, isLoading: spotlightLoading } = useBlogSpotlight();
  const { latestByTagSlug, podcastPosts, podcastTag, isLoading } =
    useBlogLatestByTags(tags);

  const heroPost =
    spotlight ??
    (newsTag ? latestByTagSlug.get(newsTag.slug) ?? null : null);

  const experiencePost = wideTag
    ? latestByTagSlug.get(wideTag.slug) ?? null
    : null;

  const gridTags = useMemo(
    () =>
      gridMagazineTags(tags, [newsTag, wideTag].filter(Boolean) as BlogTagApiItem[]),
    [tags, newsTag, wideTag],
  );

  const gridItems = gridTags
    .map((tag) => {
      const post = latestByTagSlug.get(tag.slug);
      return post ? { tag, post } : null;
    })
    .filter(Boolean) as Array<{ tag: BlogTagApiItem; post: NonNullable<ReturnType<typeof latestByTagSlug.get>> }>;

  const loading = isLoading || spotlightLoading;
  const showBelowFold = !loading || Boolean(heroPost);

  return (
    <div className="flex flex-col gap-4">
      <BlogMagazineHeader onAllTopics={onAllTopics} />
      <BlogTagFilterStrip tags={tags} onSelectTag={onSelectTag} />

      <main className="flex flex-col gap-4 px-4">
        {loading && !heroPost ? (
          <Shimmer className="h-[320px] w-full rounded-xl" />
        ) : heroPost ? (
          <BlogMagazineHero
            post={heroPost}
            tagLabel={newsTag?.name ?? "خبر امروز"}
          />
        ) : null}

        {showBelowFold && loading && !experiencePost ? (
          <Shimmer className="h-[180px] w-full rounded-xl" />
        ) : showBelowFold && experiencePost && wideTag ? (
          <BlogMagazineWideCard
            post={experiencePost}
            tagLabel={wideTag.name}
            ctaLabel={experienceTag ? "مشاهده تجربه" : "ادامه مطلب"}
          />
        ) : null}

        {showBelowFold && loading && podcastPosts.length === 0 ? (
          <div className="space-y-3">
            <Shimmer className="h-5 w-24 rounded-md" />
            <div className="flex gap-4 overflow-hidden">
              {Array.from({ length: 3 }).map((_, index) => (
                <Shimmer key={index} className="size-[120px] shrink-0 rounded-2xl" />
              ))}
            </div>
          </div>
        ) : showBelowFold ? (
          <BlogPodcastRow posts={podcastPosts} tag={podcastTag} />
        ) : null}

        {showBelowFold && loading && gridItems.length === 0 ? (
          <div className="grid grid-cols-2 gap-2">
            {Array.from({ length: 4 }).map((_, index) => (
              <Shimmer key={index} className="h-[180px] rounded-xl" />
            ))}
          </div>
        ) : showBelowFold && gridItems.length > 0 ? (
          <div className="grid grid-cols-2 gap-2">
            {gridItems.map(({ tag, post }, index) => (
              <BlogMagazineGridCard
                key={tag.id}
                tag={tag}
                post={post}
                aboveFold={!heroPost && index === 0}
              />
            ))}
          </div>
        ) : null}
      </main>
    </div>
  );
};

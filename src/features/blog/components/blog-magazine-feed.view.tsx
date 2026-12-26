"use client";

import { useEffect, useMemo } from "react";

import { Shimmer } from "@/components/ui/shimmer";

import { useBlogLatestByTags } from "@/features/blog/api/use-blog-latest-by-tags.api";
import { useBlogNewsLatest } from "@/features/blog/api/use-blog-news-latest.api";
import { useBlogPodcastGroups } from "@/features/blog/api/use-blog-podcast-groups.api";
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
import { BlogMagazineWideCard } from "@/features/blog/components/blog-magazine-wide-card.view";
import { BlogNewsSwiper } from "@/features/blog/components/blog-news-swiper.view";
import { BlogPodcastRow } from "@/features/blog/components/blog-podcast-row.view";
import { BlogTagFilterStrip } from "@/features/blog/components/blog-tag-filter-strip.view";

type BlogMagazineFeedProps = {
  tags: BlogTagApiItem[];
  onSelectTag: (slug: string) => void;
  onLoadingChange?: (loading: boolean) => void;
};

export const BlogMagazineFeed = ({
  tags,
  onSelectTag,
  onLoadingChange,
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
  const { items: newsPosts, isLoading: newsLoading } = useBlogNewsLatest(
    newsTag?.slug,
    6,
    { enabled: Boolean(newsTag?.slug) },
  );
  const { latestByTagSlug, podcastPosts, podcastTag, isLoading } =
    useBlogLatestByTags(tags);
  const { groups: podcastGroups, isInitialLoading: podcastGroupsLoading } =
    useBlogPodcastGroups();

  const newsSlides = useMemo(() => {
    if (!spotlight) return newsPosts.slice(0, 6);

    const withoutSpotlight = newsPosts.filter(
      (post) => post.id !== spotlight.id,
    );
    return [spotlight, ...withoutSpotlight].slice(0, 6);
  }, [newsPosts, spotlight]);

  const experiencePost = wideTag
    ? (latestByTagSlug.get(wideTag.slug) ?? null)
    : null;

  const gridTags = useMemo(() => {
    // Keep news in the 2-col grid with the other magazine cards (swiper stays too).
    const reserved = [wideTag].filter(Boolean) as BlogTagApiItem[];
    const tagsForGrid = gridMagazineTags(tags, reserved);
    if (!newsTag || reserved.some((tag) => tag.id === newsTag.id))
      return tagsForGrid;
    if (tagsForGrid.some((tag) => tag.id === newsTag.id)) {
      return [newsTag, ...tagsForGrid.filter((tag) => tag.id !== newsTag.id)];
    }
    if ((newsTag.postCount ?? 0) > 0) return [newsTag, ...tagsForGrid];
    return tagsForGrid;
  }, [tags, newsTag, wideTag]);

  const gridItems = gridTags
    .map((tag) => {
      const fromLatest = latestByTagSlug.get(tag.slug);
      const post =
        fromLatest ??
        (newsTag && tag.id === newsTag.id ? (newsPosts[0] ?? null) : null);
      return post ? { tag, post } : null;
    })
    .filter(Boolean) as Array<{
    tag: BlogTagApiItem;
    post: NonNullable<ReturnType<typeof latestByTagSlug.get>>;
  }>;

  const newsSectionLoading = newsLoading || spotlightLoading;
  const loading = isLoading || newsSectionLoading || podcastGroupsLoading;
  const showBelowFold = !loading || newsSlides.length > 0;

  useEffect(() => {
    onLoadingChange?.(loading);
    return () => onLoadingChange?.(true);
  }, [loading, onLoadingChange]);

  return (
    <>
      <BlogMagazineHeader tags={tags} onSelectTag={onSelectTag} />

      <main className="flex flex-col gap-4 px-4 pt-3">
        <BlogNewsSwiper
          posts={newsSlides}
          spotlightPostId={spotlight?.id ?? null}
          isLoading={newsSectionLoading}
        />

        <div className="-mx-4">
          <BlogTagFilterStrip tags={tags} onSelectTag={onSelectTag} />
        </div>

        {showBelowFold && loading && !experiencePost ? (
          <Shimmer className="h-[180px] w-full rounded-xl" />
        ) : showBelowFold && experiencePost && wideTag ? (
          <BlogMagazineWideCard
            post={experiencePost}
            tagSlug={wideTag.slug}
            tagLabel={wideTag.name}
          />
        ) : null}

        {showBelowFold &&
        loading &&
        podcastGroups.length === 0 &&
        podcastPosts.length === 0 ? (
          <div className="space-y-3">
            <Shimmer className="h-5 w-24 rounded-md" />
            <div className="flex gap-4 overflow-hidden">
              {Array.from({ length: 3 }).map((_, index) => (
                <Shimmer
                  key={index}
                  className="size-[120px] shrink-0 rounded-2xl"
                />
              ))}
            </div>
          </div>
        ) : showBelowFold ? (
          <BlogPodcastRow
            groups={podcastGroups}
            posts={podcastPosts}
            tag={podcastTag}
          />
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
                aboveFold={newsSlides.length === 0 && index === 0}
              />
            ))}
          </div>
        ) : null}
      </main>
    </>
  );
};

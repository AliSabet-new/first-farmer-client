"use client";

import { useMemo } from "react";

import { Shimmer } from "@/components/ui/shimmer";

import { useBlogFeed } from "@/features/blog/api/use-blog-feed.api";
import { useBlogPodcastGroups } from "@/features/blog/api/use-blog-podcast-groups.api";
import { useBlogSpotlight } from "@/features/blog/api/use-blog-spotlight.api";
import type { BlogPostItem, BlogTagApiItem } from "@/features/blog/api/blog.types";
import {
  isNewsTag,
  isPodcastPost,
  isPodcastTag,
  sortMagazineTags,
} from "@/features/blog/blog-tag.helpers";
import { BlogMagazineFeedCard } from "@/features/blog/components/blog-magazine-feed-card.view";
import { BlogNewsSwiper } from "@/features/blog/components/blog-news-swiper.view";
import { BlogPodcastRow } from "@/features/blog/components/blog-podcast-row.view";
import { BlogSectionHeading } from "@/features/blog/components/blog-section-heading.view";
import { useBlogLatestByTags } from "@/features/blog/api/use-blog-latest-by-tags.api";

type BlogMagazineFeedProps = {
  tags: BlogTagApiItem[];
  selectedChip?: string | null;
  onSelectTag?: (slug: string) => void;
};

const SECTION_LIMIT = 3;

const todayLabel = () =>
  new Intl.DateTimeFormat("fa-IR", {
    weekday: "long",
    day: "numeric",
    month: "long",
    timeZone: "Asia/Tehran",
  }).format(new Date());

export const BlogMagazineFeed = ({
  tags,
  selectedChip = null,
  onSelectTag,
}: BlogMagazineFeedProps) => {
  const selectedTag =
    tags.find((tag) => tag.slug === selectedChip) ?? null;
  const isFiltered = Boolean(selectedChip);
  const isPodcastFilter = selectedTag ? isPodcastTag(selectedTag) : false;

  const { spotlight, isLoading: spotlightLoading } = useBlogSpotlight();
  const {
    postsByTagSlug,
    podcastPosts,
    podcastTag,
    isLoading: podcastLoading,
  } = useBlogLatestByTags(tags, {
    enabled: !isFiltered || isPodcastFilter,
    limitPerTag: SECTION_LIMIT,
  });
  const { groups: podcastGroups, isInitialLoading: podcastGroupsLoading } =
    useBlogPodcastGroups({ enabled: !isFiltered || isPodcastFilter });

  const {
    items: latestPosts,
    isInitialLoading: latestLoading,
    isFetching: latestFetching,
  } = useBlogFeed(selectedChip ? { tag: selectedChip } : {});

  const headlinePosts = useMemo(() => {
    const pool: BlogPostItem[] = [];
    if (spotlight) pool.push(spotlight);

    const append = (posts: BlogPostItem[], skipPodcast: boolean) => {
      for (const post of posts) {
        if (pool.some((item) => item.id === post.id)) continue;
        if (skipPodcast && isPodcastPost(post)) continue;
        pool.push(post);
        if (pool.length >= 6) return;
      }
    };

    append(latestPosts, true);
    if (pool.length < 2) append(latestPosts, false);
    return pool.slice(0, 6);
  }, [latestPosts, spotlight]);

  const topicSections = useMemo(() => {
    if (isFiltered) return [];
    const ordered = sortMagazineTags(tags).filter((tag) => !isPodcastTag(tag));
    const newsFirst = [
      ...ordered.filter(isNewsTag),
      ...ordered.filter((tag) => !isNewsTag(tag)),
    ];
    return newsFirst
      .map((tag) => ({
        tag,
        posts: (postsByTagSlug.get(tag.slug) ?? []).slice(0, SECTION_LIMIT),
      }))
      .filter((section) => section.posts.length > 0);
  }, [isFiltered, postsByTagSlug, tags]);

  const previewPosts = latestPosts.slice(0, SECTION_LIMIT);
  const headlineLoading = latestLoading || spotlightLoading;
  const podcastSectionLoading = podcastLoading || podcastGroupsLoading;
  const showResultsLoading = latestLoading || (latestFetching && latestPosts.length === 0);
  const previewPodcastGroups = podcastGroups.slice(0, SECTION_LIMIT);
  const previewPodcastPosts = podcastPosts.slice(0, SECTION_LIMIT);

  return (
    <main className="flex flex-col gap-6 pb-4 pt-4">
      {!isFiltered && (headlinePosts.length > 0 || headlineLoading) ? (
        <section className="flex flex-col gap-3">
          <div className="flex items-center justify-between gap-2 px-4">
            <h2 className="text-[20px] font-bold leading-7 text-foreground">تیترهای برتر</h2>
            <span className="text-[12px] text-muted-foreground">{todayLabel()}</span>
          </div>
          <BlogNewsSwiper posts={headlinePosts} isLoading={headlineLoading} />
        </section>
      ) : null}

      {!isFiltered
        ? topicSections
            .filter((section) => isNewsTag(section.tag))
            .map((section) => (
              <section key={section.tag.id} className="flex flex-col gap-3 px-4">
                <BlogSectionHeading
                  title={section.tag.name}
                  accent="secondary"
                  actionLabel="مشاهده همه"
                  onAction={() => onSelectTag?.(section.tag.slug)}
                />
                <div className="flex flex-col gap-3">
                  {section.posts.map((post, index) => (
                    <BlogMagazineFeedCard
                      key={post.id}
                      post={post}
                      priority={index === 0}
                    />
                  ))}
                </div>
              </section>
            ))
        : null}

      {!isFiltered ? (
        podcastSectionLoading &&
        podcastGroups.length === 0 &&
        podcastPosts.length === 0 ? (
          <div className="space-y-3 px-4">
            <Shimmer className="h-5 w-20 rounded-md" />
            <Shimmer className="h-[84px] w-full rounded-[20px]" />
          </div>
        ) : (
          <BlogPodcastRow
            groups={previewPodcastGroups}
            posts={previewPodcastPosts}
            tag={null}
            onSeeAll={
              podcastTag ? () => onSelectTag?.(podcastTag.slug) : undefined
            }
          />
        )
      ) : null}

      {!isFiltered
        ? topicSections
            .filter((section) => !isNewsTag(section.tag))
            .map((section) => (
              <section key={section.tag.id} className="flex flex-col gap-3 px-4">
                <BlogSectionHeading
                  title={section.tag.name}
                  actionLabel="مشاهده همه"
                  onAction={() => onSelectTag?.(section.tag.slug)}
                />
                <div className="flex flex-col gap-3">
                  {section.posts.map((post) => (
                    <BlogMagazineFeedCard key={post.id} post={post} />
                  ))}
                </div>
              </section>
            ))
        : null}

      {isFiltered && isPodcastFilter ? (
        podcastSectionLoading &&
        podcastGroups.length === 0 &&
        podcastPosts.length === 0 ? (
          <div className="space-y-3 px-4">
            <Shimmer className="h-[84px] w-full rounded-[20px]" />
          </div>
        ) : (
          <BlogPodcastRow
            groups={previewPodcastGroups}
            posts={previewPodcastPosts}
            tag={selectedTag}
            hideHeading
          />
        )
      ) : null}

      {isFiltered ? (
        <section className="flex flex-col gap-3 px-4">
          <BlogSectionHeading
            title={selectedTag?.name ?? "تازه‌های مجله"}
            accent={selectedTag && isNewsTag(selectedTag) ? "secondary" : "primary"}
            actionLabel={selectedTag ? "مشاهده همه" : undefined}
            onAction={
              selectedTag ? () => onSelectTag?.(selectedTag.slug) : undefined
            }
          />

          {showResultsLoading ? (
            <div className="flex flex-col gap-3">
              {Array.from({ length: 3 }).map((_, index) => (
                <Shimmer key={index} className="h-[96px] rounded-[16px]" delayMs={index * 40} />
              ))}
            </div>
          ) : previewPosts.length === 0 ? (
            <p className="py-8 text-center text-sm text-muted-foreground">مطلبی در این موضوع نیست.</p>
          ) : (
            <div className="flex flex-col gap-3">
              {previewPosts.map((post, index) => (
                <BlogMagazineFeedCard
                  key={post.id}
                  post={post}
                  priority={index < 2}
                />
              ))}
            </div>
          )}
        </section>
      ) : null}
    </main>
  );
};

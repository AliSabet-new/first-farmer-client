"use client";

import Link from "next/link";
import { Play } from "lucide-react";

import {
  blogPodcastGroupPath,
  blogPostDetailPath,
} from "@/features/blog/api/blog.utils";
import type {
  BlogPodcastGroupSummary,
  BlogPostItem,
  BlogTagApiItem,
} from "@/features/blog/api/blog.types";
import { BlogCover } from "@/features/blog/components/blog-cover.view";
import { BlogSectionHeading } from "@/features/blog/components/blog-section-heading.view";

type BlogPodcastRowProps = {
  groups?: BlogPodcastGroupSummary[];
  posts: BlogPostItem[];
  tag: BlogTagApiItem | null | undefined;
  hideHeading?: boolean;
  onSeeAll?: () => void;
};

const toFaDigits = (value: number) =>
  new Intl.NumberFormat("fa-IR", { useGrouping: false }).format(value);

export const BlogPodcastRow = ({
  groups = [],
  posts,
  hideHeading = false,
  onSeeAll,
}: BlogPodcastRowProps) => {
  const showGroups = groups.length > 0;
  if (!showGroups && posts.length === 0) return null;

  const countLabel = showGroups
    ? `${toFaDigits(groups.length)} برنامه`
    : `${toFaDigits(posts.length)} قسمت`;

  return (
    <section className="flex flex-col gap-3">
      {hideHeading ? null : (
        <BlogSectionHeading
          title="پادکست"
          className="px-4"
          actionLabel={onSeeAll ? "مشاهده همه" : undefined}
          onAction={onSeeAll}
          meta={onSeeAll ? undefined : countLabel}
        />
      )}

      <div className="flex snap-x snap-mandatory gap-3 overflow-x-auto px-4 pb-1 scrollbar-none">
        {showGroups
          ? groups.map((group) => (
              <Link
                key={group.id}
                href={blogPodcastGroupPath(group.slug)}
                className="flex w-[84%] shrink-0 snap-start items-center justify-between gap-3 rounded-[20px] border border-border/70 bg-card p-3.5"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <div className="relative size-12 shrink-0 overflow-hidden rounded-[12px] bg-muted">
                    <BlogCover src={group.coverImageUrl} sizes="48px" />
                  </div>
                  <div className="flex min-w-0 flex-col gap-0.5">
                    <span className="text-[12px] font-medium text-secondary">
                      {toFaDigits(group.episodeCount || 0)} قسمت
                    </span>
                    <h3 className="line-clamp-2 text-[15px] font-semibold leading-[22px] text-foreground">
                      {group.title}
                    </h3>
                  </div>
                </div>
                <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground">
                  <Play className="ms-0.5 size-5 fill-white" />
                </span>
              </Link>
            ))
          : posts.map((post) => (
              <Link
                key={post.id}
                href={blogPostDetailPath(post.id)}
                className="flex w-[84%] shrink-0 snap-start items-center justify-between gap-3 rounded-[20px] border border-border/70 bg-card p-3.5"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <div className="relative size-12 shrink-0 overflow-hidden rounded-[12px] bg-muted">
                    <BlogCover src={post.coverImageUrl} sizes="48px" />
                  </div>
                  <div className="flex min-w-0 flex-col gap-0.5">
                    <h3 className="line-clamp-2 text-[15px] font-semibold leading-[22px] text-foreground">
                      {post.title}
                    </h3>
                  </div>
                </div>
                <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground">
                  <Play className="ms-0.5 size-5 fill-white" />
                </span>
              </Link>
            ))}
      </div>
    </section>
  );
};

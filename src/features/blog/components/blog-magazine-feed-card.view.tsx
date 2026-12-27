"use client";

import Link from "next/link";

import {
  blogPostDetailPath,
  formatBlogDateTime,
} from "@/features/blog/api/blog.utils";
import type { BlogPostItem } from "@/features/blog/api/blog.types";
import { BlogCover } from "@/features/blog/components/blog-cover.view";
import {
  BlogPostAudienceAction,
  BlogPostSaveButton,
} from "@/features/blog/components/blog-post-engagement.view";

type BlogMagazineFeedCardProps = {
  post: BlogPostItem;
  priority?: boolean;
};

export const BlogMagazineFeedCard = ({
  post,
  priority = false,
}: BlogMagazineFeedCardProps) => {
  const timeLabel = formatBlogDateTime(post.displayTime);
  const href = blogPostDetailPath(post.id);

  return (
    <article className="flex items-stretch gap-3 rounded-[16px] border border-border/70 bg-card p-3 transition-colors hover:bg-muted/70">
      <Link
        href={href}
        className="relative h-[72px] w-[108px] shrink-0 overflow-hidden rounded-[6px] bg-muted"
      >
        <BlogCover src={post.coverImageUrl} sizes="108px" aboveFold={priority} />
      </Link>

      <div className="flex min-w-0 flex-1 flex-col justify-between gap-1.5">
        <Link href={href}>
          <h3 className="line-clamp-2 text-[15px] font-semibold leading-[22px] text-foreground">
            {post.title}
          </h3>
        </Link>
        <div className="flex h-6 items-center justify-between gap-2">
          <p className="min-w-0 truncate text-[12px] leading-none text-muted-foreground">
            {timeLabel}
          </p>
          <div className="flex h-6 shrink-0 items-center gap-0.5">
            <BlogPostAudienceAction
              postId={post.id}
              title={post.title}
              viewCount={post.viewCount}
            />
            <BlogPostSaveButton postId={post.id} />
          </div>
        </div>
      </div>
    </article>
  );
};

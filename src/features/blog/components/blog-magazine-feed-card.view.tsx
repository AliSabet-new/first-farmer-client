"use client";

import Link from "next/link";

import { blogPostDetailPath } from "@/features/blog/api/blog.utils";
import type { BlogPostItem } from "@/features/blog/api/blog.types";
import { BlogCover } from "@/features/blog/components/blog-cover.view";
import {
  BlogPostSaveButton,
  BlogPostViews,
} from "@/features/blog/components/blog-post-engagement.view";
import { formatRelativeItemTime } from "@/lib/format-relative-time";
import { cn } from "@/lib/utils";

type BlogMagazineFeedCardProps = {
  post: BlogPostItem;
  priority?: boolean;
  showEngagement?: boolean;
};

const toFaDigits = (value: number) =>
  new Intl.NumberFormat("fa-IR", { useGrouping: false }).format(value);

export const BlogMagazineFeedCard = ({
  post,
  priority = false,
  showEngagement = false,
}: BlogMagazineFeedCardProps) => {
  const timeLabel = formatRelativeItemTime(post.displayTime);
  const readingLabel = `${toFaDigits(post.readingTimeMinutes)} دقیقه مطالعه`;
  const meta = timeLabel || readingLabel;
  const href = blogPostDetailPath(post.id);

  return (
    <article
      className={cn(
        "flex gap-2 rounded-[16px] border border-border/70 bg-card p-3 transition-colors hover:bg-muted/70",
        showEngagement ? "items-stretch" : "items-center",
      )}
    >
      <Link
        href={href}
        className={cn(
          "flex min-w-0 flex-1 flex-col gap-1.5",
          showEngagement && "justify-between",
        )}
      >
        <h3 className="line-clamp-2 text-[15px] font-semibold leading-[22px] text-foreground">
          {post.title}
        </h3>
        <p className="flex h-6 items-center text-[12px] leading-none text-muted-foreground">{meta}</p>
      </Link>

      {showEngagement ? (
        <div className="flex h-6 shrink-0 items-center gap-0.5 self-end">
          <BlogPostViews count={post.viewCount} />
          <BlogPostSaveButton postId={post.id} />
        </div>
      ) : null}

      <Link
        href={href}
        className={cn(
          "relative size-20 shrink-0 overflow-hidden rounded-[6px] bg-muted",
          showEngagement && "self-center",
        )}
      >
        <BlogCover src={post.coverImageUrl} sizes="80px" aboveFold={priority} />
      </Link>
    </article>
  );
};

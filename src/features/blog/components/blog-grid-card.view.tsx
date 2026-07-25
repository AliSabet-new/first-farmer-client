"use client";

import { Image } from "@/components/app-image";
import Link from "next/link";
import { Play } from "lucide-react";

import {
  blogCategoryBadgeClassName,
  getBlogCategoryLabel,
  isBlogVideoPost,
  resolveBlogCategoryTone,
} from "@/features/blog/components/blog-category-badge.utils";
import { blogPostDetailPath, blogTagPath, estimateBlogReadingTimeMinutes } from "@/features/blog/api/blog.utils";
import type { BlogPostItem } from "@/features/blog/api/blog.types";
import { formatRelativeItemTime } from "@/lib/format-relative-time";
import { cn } from "@/lib/utils";

type BlogGridCardProps = {
  post: BlogPostItem;
  priority?: boolean;
};

const toFaDigits = (value: number) =>
  new Intl.NumberFormat("fa-IR", { useGrouping: false }).format(value);

export const BlogGridCard = ({ post, priority = false }: BlogGridCardProps) => {
  const label = getBlogCategoryLabel(post);
  const primaryTag = post.tags[0] ?? null;
  const tone = resolveBlogCategoryTone(primaryTag?.name || label);
  const timeLabel = formatRelativeItemTime(post.displayTime);
  const isVideo = isBlogVideoPost(post);
  const minutes = estimateBlogReadingTimeMinutes(post.excerpt);
  const meta = isVideo
    ? `${toFaDigits(minutes)} دقیقه`
    : timeLabel || `${toFaDigits(minutes)} دقیقه مطالعه`;
  const badgeLabel = primaryTag?.name || label;

  return (
    <article className="group relative flex min-w-0 flex-col overflow-hidden rounded-lg border border-gray-100 bg-white shadow-sm transition hover:border-gray-200 hover:shadow-md">
      <Link
        href={blogPostDetailPath(post.id)}
        className="relative aspect-[4/3] w-full overflow-hidden bg-gray-100"
      >
        {post.coverImageUrl ? (
          <Image
            src={post.coverImageUrl}
            alt={post.title}
            fill
            sizes="33vw"
            aboveFold={priority}
            className="object-cover transition-transform duration-300 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-emerald-100 to-gray-200 text-sm font-bold text-emerald-700">
            {post.title.charAt(0) || "م"}
          </div>
        )}

        {isVideo ? (
          <span className="absolute inset-0 z-10 flex items-center justify-center">
            <span className="flex size-7 items-center justify-center rounded-full bg-black/55 text-white backdrop-blur-sm">
              <Play size={12} className="ms-0.5 fill-white" />
            </span>
          </span>
        ) : null}
      </Link>

      {badgeLabel ? (
        primaryTag ? (
          <Link
            href={blogTagPath(primaryTag.slug)}
            className={cn(
              "absolute right-1 top-1 z-20 max-w-[90%] truncate rounded-md px-1.5 py-0.5 text-[8px] font-bold shadow-sm",
              blogCategoryBadgeClassName(tone),
            )}
          >
            {badgeLabel}
          </Link>
        ) : (
          <span
            className={cn(
              "absolute right-1 top-1 z-20 max-w-[90%] truncate rounded-md px-1.5 py-0.5 text-[8px] font-bold shadow-sm",
              blogCategoryBadgeClassName(tone),
            )}
          >
            {badgeLabel}
          </span>
        )
      ) : null}

      <Link href={blogPostDetailPath(post.id)} className="flex flex-1 flex-col gap-1 p-2">
        <h3 className="line-clamp-2 min-h-[2rem] text-[11px] font-bold leading-snug text-gray-900">
          {post.title}
        </h3>
        {meta ? <p className="mt-auto text-[9px] text-gray-500">{meta}</p> : null}
      </Link>
    </article>
  );
};

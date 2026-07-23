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
import { blogPostDetailPath, estimateBlogReadingTimeMinutes } from "@/features/blog/api/blog.utils";
import type { BlogPostItem } from "@/features/blog/api/blog.types";
import { formatRelativeItemTime } from "@/lib/format-relative-time";
import { cn } from "@/lib/utils";

type BlogFeaturedClusterProps = {
  featured: BlogPostItem;
  sidePosts: BlogPostItem[];
};

const toFaDigits = (value: number) =>
  new Intl.NumberFormat("fa-IR", { useGrouping: false }).format(value);

const postMetaLabel = (post: BlogPostItem) => {
  const minutes = estimateBlogReadingTimeMinutes(post.excerpt);
  if (isBlogVideoPost(post)) return `${toFaDigits(minutes)} دقیقه`;
  return `${toFaDigits(minutes)} دقیقه مطالعه`;
};

const CategoryBadge = ({ post }: { post: BlogPostItem }) => {
  const label = getBlogCategoryLabel(post);
  if (!label) return null;
  const tone = resolveBlogCategoryTone(label);

  return (
    <span
      className={cn(
        "absolute right-1.5 top-1.5 z-10 rounded-md px-1.5 py-0.5 text-[9px] font-bold shadow-sm",
        blogCategoryBadgeClassName(tone),
      )}
    >
      {label}
    </span>
  );
};

const SideCard = ({ post, priority = false }: { post: BlogPostItem; priority?: boolean }) => {
  const isVideo = isBlogVideoPost(post);
  const meta = postMetaLabel(post);

  return (
    <Link
      href={blogPostDetailPath(post.id)}
      className="group relative block min-h-0 overflow-hidden rounded-lg bg-gray-100 shadow-sm"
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
        <div className="absolute inset-0 bg-gradient-to-br from-emerald-600 to-emerald-900" />
      )}

      <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/25 to-transparent" />
      <CategoryBadge post={post} />

      {isVideo ? (
        <span className="absolute inset-0 z-10 flex items-center justify-center">
          <span className="flex size-9 items-center justify-center rounded-full bg-black/55 text-white backdrop-blur-sm">
            <Play size={16} className="ms-0.5 fill-white" />
          </span>
        </span>
      ) : null}

      <div className="absolute inset-x-0 bottom-0 z-10 space-y-0.5 p-2">
        <h3 className="line-clamp-2 text-[11px] font-bold leading-snug text-white">{post.title}</h3>
        <p className="text-[9px] text-white/80">{meta}</p>
      </div>
    </Link>
  );
};

export const BlogFeaturedCluster = ({ featured, sidePosts }: BlogFeaturedClusterProps) => {
  const timeLabel = formatRelativeItemTime(featured.displayTime);
  const isVideo = isBlogVideoPost(featured);

  return (
    <section className="mt-1.5 grid grid-cols-3 gap-1.5 px-3" dir="rtl">
      <Link
        href={blogPostDetailPath(featured.id)}
        className="group col-span-2 flex min-h-[260px] flex-col overflow-hidden rounded-lg border border-gray-100 bg-white shadow-sm"
      >
        <div className="relative min-h-0 flex-[1.35] overflow-hidden bg-gray-100">
          {featured.coverImageUrl ? (
            <Image
              src={featured.coverImageUrl}
              alt={featured.title}
              fill
              sizes="66vw"
              aboveFold
              className="object-cover transition-transform duration-300 group-hover:scale-105"
            />
          ) : (
            <div className="absolute inset-0 bg-gradient-to-br from-emerald-600 to-emerald-900" />
          )}
          <CategoryBadge post={featured} />
          {isVideo ? (
            <span className="absolute inset-0 z-10 flex items-center justify-center">
              <span className="flex size-11 items-center justify-center rounded-full bg-black/55 text-white backdrop-blur-sm">
                <Play size={20} className="ms-0.5 fill-white" />
              </span>
            </span>
          ) : null}
        </div>

        <div className="space-y-1 px-2.5 py-2.5">
          <h3 className="line-clamp-2 text-[13px] font-bold leading-snug text-gray-900">
            {featured.title}
          </h3>
          {timeLabel ? <p className="text-[10px] text-gray-500">{timeLabel}</p> : null}
        </div>
      </Link>

      <div className="col-span-1 grid min-h-[260px] grid-rows-2 gap-1.5">
        {sidePosts[0] ? <SideCard post={sidePosts[0]} priority /> : <div className="rounded-lg bg-gray-200/70" />}
        {sidePosts[1] ? <SideCard post={sidePosts[1]} /> : <div className="rounded-lg bg-gray-200/70" />}
      </div>
    </section>
  );
};

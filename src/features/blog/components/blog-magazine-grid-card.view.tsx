"use client";

import Link from "next/link";
import { Bookmark, Clock } from "lucide-react";
import { Image } from "@/components/app-image";

import {
  blogPostDetailPath,
  blogTagPath,
  estimateBlogReadingTimeMinutes,
} from "@/features/blog/api/blog.utils";
import type { BlogPostItem, BlogTagApiItem } from "@/features/blog/api/blog.types";

type BlogMagazineGridCardProps = {
  post: BlogPostItem;
  tag: BlogTagApiItem;
  aboveFold?: boolean;
};

const toFaDigits = (value: number) =>
  new Intl.NumberFormat("fa-IR", { useGrouping: false }).format(value);

export const BlogMagazineGridCard = ({
  post,
  tag,
  aboveFold = false,
}: BlogMagazineGridCardProps) => {
  const minutes = estimateBlogReadingTimeMinutes(post.excerpt);

  return (
    <article className="group relative h-[180px] overflow-hidden rounded-xl shadow-sm">
      <Link
        href={blogPostDetailPath(post.id)}
        className="absolute inset-0 z-0 block"
        aria-label={post.title}
      >
        {post.coverImageUrl ? (
          <Image
            src={post.coverImageUrl}
            alt={post.title}
            fill
            aboveFold={aboveFold}
            sizes="50vw"
            className="object-cover transition-transform duration-700 group-hover:scale-105"
          />
        ) : (
          <div className="absolute inset-0 bg-gradient-to-br from-stone-500 to-stone-900" />
        )}
      </Link>

      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/80 to-black/10"
      />

      <Link
        href={blogTagPath(tag.slug)}
        className="absolute right-3 top-3 z-10 rounded-full bg-white/90 px-3 py-1 text-[11px] font-medium text-gray-900 backdrop-blur-sm"
      >
        {tag.name}
      </Link>

      <div className="pointer-events-none absolute inset-x-2 bottom-2 z-[1] text-white">
        <h3 className="mb-1 line-clamp-2 text-[12px] font-bold leading-tight">
          {post.title}
        </h3>
        <div className="flex items-center justify-between gap-1">
          <div className="flex items-center gap-1 whitespace-nowrap text-[10px] text-white/60">
            <Clock className="size-3.5" />
            {toFaDigits(minutes)} دقیقه مطالعه
          </div>
          <span className="text-white/80" aria-hidden>
            <Bookmark className="size-4" />
          </span>
        </div>
      </div>
    </article>
  );
};

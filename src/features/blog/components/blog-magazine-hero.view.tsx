"use client";

import Link from "next/link";
import { ChevronLeft, Clock, Star } from "lucide-react";
import { Image } from "@/components/app-image";

import { blogPostDetailPath } from "@/features/blog/api/blog.utils";
import type { BlogPostItem } from "@/features/blog/api/blog.types";
import { formatRelativeItemTime } from "@/lib/format-relative-time";

type BlogMagazineHeroProps = {
  post: BlogPostItem;
  tagLabel?: string | null;
  aboveFold?: boolean;
  featured?: boolean;
};

export const BlogMagazineHero = ({
  post,
  tagLabel,
  aboveFold = false,
  featured = true,
}: BlogMagazineHeroProps) => {
  const timeLabel = formatRelativeItemTime(post.displayTime);

  return (
    <article className="group relative h-[320px] overflow-hidden rounded-xl shadow-sm">
      <Link href={blogPostDetailPath(post.id)} className="absolute inset-0 block">
        {post.coverImageUrl ? (
          <Image
            src={post.coverImageUrl}
            alt={post.title}
            fill
            aboveFold={aboveFold}
            sizes="(max-width: 28rem) 100vw"
            className="object-cover transition-transform duration-700 group-hover:scale-105"
          />
        ) : (
          <div className="absolute inset-0 bg-gradient-to-br from-emerald-700 to-emerald-950" />
        )}

        <div
          aria-hidden
          className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/30 to-transparent"
        />

        <div className="absolute inset-x-3 top-3 flex items-start justify-between">
          <span className="rounded-full bg-white/90 px-3 py-1 text-[11px] font-medium text-gray-900 backdrop-blur-sm">
            {tagLabel?.trim() || "خبر امروز"}
          </span>
          {featured ? (
            <span className="flex items-center gap-1 rounded-full bg-emerald-700/90 px-3 py-1 text-[11px] font-medium text-white backdrop-blur-sm">
              <Star className="size-3.5 fill-white" />
              خبر ویژه
            </span>
          ) : null}
        </div>

        <div className="absolute inset-x-3 bottom-4 text-white">
          <h2 className="mb-1 line-clamp-2 text-lg font-bold leading-tight">{post.title}</h2>
          {post.excerpt ? (
            <p className="mb-3 line-clamp-2 text-[12px] leading-5 text-white/80">
              {post.excerpt}
            </p>
          ) : null}
          <div className="flex items-center justify-between gap-2">
            {timeLabel ? (
              <div className="flex items-center gap-1 text-[11px] text-white/80">
                <Clock className="size-3.5" />
                {timeLabel}
              </div>
            ) : (
              <span />
            )}
            <span className="flex items-center gap-1 text-[12px] font-bold text-amber-300">
              ادامه مطلب
              <ChevronLeft className="size-3.5" />
            </span>
          </div>
        </div>
      </Link>
    </article>
  );
};

"use client";

import { Image } from "@/components/app-image";
import Link from "next/link";

import { blogPostDetailPath, formatBlogDate } from "@/features/blog/api/blog.utils";
import type { BlogPostItem } from "@/features/blog/api/blog.types";

type BlogRecommendedCardProps = {
  post: BlogPostItem;
};

export const BlogRecommendedCard = ({ post }: BlogRecommendedCardProps) => {
  const dateLabel = formatBlogDate(post.displayTime);

  return (
    <Link
      href={blogPostDetailPath(post.id)}
      className="group flex h-52 w-52 shrink-0 flex-col space-y-3 bg-transparent p-1"
    >
      <div className="relative h-32 w-full overflow-hidden rounded-lg">
        {post.coverImageUrl ? (
          <Image
            src={post.coverImageUrl}
            alt={post.title}
            fill
            sizes="208px"
            className="object-cover transition-transform duration-300 group-hover:scale-[1.03]"
          />
        ) : (
          <div className="flex h-full items-center justify-center bg-gradient-to-br from-emerald-100 to-gray-200 text-2xl font-bold text-emerald-700">
            {post.title.charAt(0) || "م"}
          </div>
        )}

        <div aria-hidden className="absolute inset-0 rounded-lg ring-1 ring-inset ring-black/5" />
      </div>

      <div className="min-h-0 flex-1">
        <h3 className="line-clamp-2 text-[15px] font-semibold leading-tight text-gray-900">
          {post.title}
        </h3>
      </div>

      <div className="flex items-center justify-end px-[3px] text-xs font-light text-gray-700">
        {dateLabel ? <span className="font-semibold">{dateLabel}</span> : null}
      </div>
    </Link>
  );
};

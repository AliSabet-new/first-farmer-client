"use client";

import Image from "next/image";
import Link from "next/link";
import { Eye } from "lucide-react";

import { blogPostDetailPath, formatBlogDate } from "@/features/blog/api/blog.utils";
import type { BlogPostItem } from "@/features/blog/api/blog.types";

type BlogListCardProps = {
  post: BlogPostItem;
};

export const BlogListCard = ({ post }: BlogListCardProps) => {
  const dateLabel = formatBlogDate(post.displayTime);

  return (
    <Link
      href={blogPostDetailPath(post.id)}
      className="group block overflow-hidden rounded-xl border border-gray-200/80 bg-white shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:border-gray-200 hover:shadow-md"
    >
      <div className="flex h-28">
        <div className="relative h-full w-28 shrink-0 overflow-hidden">
          {post.coverImageUrl ? (
            <Image
              src={post.coverImageUrl}
              alt={post.title}
              fill
              sizes="112px"
              className="object-cover"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-emerald-100 to-gray-200 text-lg font-bold text-emerald-700">
              {post.title.charAt(0) || "م"}
            </div>
          )}
        </div>

        <div className="flex min-w-0 flex-1 flex-col justify-evenly p-2">
          {post.categoryName ? (
            <span className="inline-flex w-fit items-center rounded-full border border-blue-100 bg-gradient-to-r from-blue-50 to-indigo-50 px-2.5 py-0.5 text-[11px] font-semibold text-blue-700">
              {post.categoryName}
            </span>
          ) : null}

          <h3 className="line-clamp-2 text-sm font-bold leading-tight text-gray-900 transition-colors group-hover:text-emerald-700">
            {post.title}
          </h3>

          <div className="flex items-center gap-3 text-[11px] text-gray-500">
            {dateLabel ? <span>{dateLabel}</span> : null}
            {post.viewCount > 0 ? (
              <span className="inline-flex items-center gap-1">
                <Eye size={11} />
                {post.viewCount.toLocaleString("fa-IR")}
              </span>
            ) : null}
          </div>
        </div>
      </div>
    </Link>
  );
};

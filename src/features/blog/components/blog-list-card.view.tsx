"use client";

import { Image } from "@/components/app-image";
import Link from "next/link";
import { Bookmark } from "lucide-react";

import { blogPostDetailPath, formatBlogDateNumeric } from "@/features/blog/api/blog.utils";
import type { BlogPostItem } from "@/features/blog/api/blog.types";
import { useSavedItem } from "@/features/saved-items/api/use-saved-item.api";
import { formatRelativeItemTime } from "@/lib/format-relative-time";

type BlogListCardProps = {
  post: BlogPostItem;
  priority?: boolean;
  dateStyle?: "relative" | "numeric";
};

const BlogListSaveButton = ({ postId }: { postId: number }) => {
  const detailPath = blogPostDetailPath(postId);
  const { isSaved, isPending, toggle } = useSavedItem("ARTICLE", postId, detailPath);

  return (
    <button
      type="button"
      onClick={(event) => {
        event.preventDefault();
        event.stopPropagation();
        toggle();
      }}
      disabled={isPending}
      className="rounded-full p-1 text-gray-400 transition hover:bg-gray-100 hover:text-emerald-700 disabled:opacity-60"
      aria-label={isSaved ? "حذف از ذخیره‌ها" : "ذخیره"}
    >
      <Bookmark size={14} className={isSaved ? "fill-emerald-600 text-emerald-600" : undefined} />
    </button>
  );
};

export const BlogListCard = ({
  post,
  priority = false,
  dateStyle = "relative",
}: BlogListCardProps) => {
  const categoryLabel =
    post.tags[0]?.name?.trim() || post.categoryName?.trim() || "مقاله";
  const timeLabel =
    dateStyle === "numeric"
      ? formatBlogDateNumeric(post.displayTime)
      : formatRelativeItemTime(post.displayTime);

  return (
    <Link
      href={blogPostDetailPath(post.id)}
      data-blog-feed-item={String(post.id)}
      className="group block w-full overflow-hidden rounded-lg border border-gray-300/50 bg-white shadow-sm transition-all duration-500 hover:-translate-y-1 hover:border-gray-200/80 hover:shadow-xl hover:shadow-gray-900/5"
    >
      <div className="flex h-28">
        <div className="relative h-full w-28 shrink-0 overflow-hidden rounded-md">
          {post.coverImageUrl ? (
            <Image
              src={post.coverImageUrl}
              alt={post.title}
              fill
              sizes="112px"
              aboveFold={priority}
              className="h-full w-full rounded-lg object-cover"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center rounded-lg bg-linear-to-br from-emerald-100 to-gray-200 text-lg font-bold text-emerald-700">
              {post.title.charAt(0) || "م"}
            </div>
          )}
        </div>

        <div className="flex min-w-0 flex-1 flex-col justify-between p-2">
          <div>
            <span className="inline-flex items-center rounded-full border border-blue-100/50 bg-linear-to-r from-blue-50 to-indigo-50 px-2 py-0.5 text-[10px] font-semibold text-blue-700">
              {categoryLabel}
            </span>
            <h3 className="mt-1.5 line-clamp-2 text-balance text-sm font-bold leading-tight text-gray-900 transition-colors duration-300 group-hover:text-blue-700">
              {post.title}
            </h3>
          </div>

          <div className="flex items-center justify-between gap-2">
            <BlogListSaveButton postId={post.id} />
            {timeLabel ? (
              <span className="text-[11px] font-medium text-gray-500">{timeLabel}</span>
            ) : null}
          </div>
        </div>
      </div>
    </Link>
  );
};

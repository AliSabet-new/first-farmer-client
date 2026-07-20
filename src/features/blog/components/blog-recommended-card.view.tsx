"use client";

import { Image } from "@/components/app-image";
import Link from "next/link";
import { Bookmark, Eye } from "lucide-react";

import { useSavedItem } from "@/features/saved-items/api/use-saved-item.api";
import { blogPostDetailPath, formatBlogDate } from "@/features/blog/api/blog.utils";
import type { BlogPostItem } from "@/features/blog/api/blog.types";

type BlogRecommendedCardProps = {
  post: BlogPostItem;
};

const BlogRecommendedSaveButton = ({ postId }: { postId: number }) => {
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
      className="absolute top-2 right-2 rounded-md bg-gray-800/60 p-1 transition hover:bg-gray-800/80 disabled:opacity-60"
      aria-label={isSaved ? "حذف از ذخیره‌ها" : "ذخیره"}
    >
      <Bookmark size={16} className={isSaved ? "fill-white text-white" : "text-white"} />
    </button>
  );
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

        <span className="absolute top-2 left-2 rounded-xl bg-gray-800/60 px-2 py-0.5 text-[10px] font-medium text-white">
          ویژه
        </span>

        <BlogRecommendedSaveButton postId={post.id} />

        <div aria-hidden className="absolute inset-0 rounded-lg ring-1 ring-inset ring-black/5" />
      </div>

      <div className="min-h-0 flex-1">
        <h3 className="line-clamp-2 text-[15px] font-semibold leading-tight text-gray-900">
          {post.title}
        </h3>
      </div>

      <div className="flex items-center justify-between px-[3px] text-xs font-light text-gray-700">
        <span className="inline-flex items-center gap-1">
          {post.viewCount > 0 ? (
            <>
              <Eye size={10} />
              {post.viewCount.toLocaleString("fa-IR")}
            </>
          ) : null}
        </span>
        {dateLabel ? <span className="font-semibold">{dateLabel}</span> : null}
      </div>
    </Link>
  );
};

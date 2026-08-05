"use client";

import { Image } from "@/components/app-image";
import Link from "next/link";
import { Eye, MessageCircle } from "lucide-react";

import { articleDetailPath } from "@/features/articles/api/article.utils";
import type { ArticleFeedItem } from "@/features/articles/api/article.types";

type ArticleListCardProps = {
  item: ArticleFeedItem;
  priority?: boolean;
};

/**
 * Horizontal article card — matched to avalkeshavarz-4 `BlogCard`.
 */
export const ArticleListCard = ({ item, priority = false }: ArticleListCardProps) => {
  const categoryLabel =
    item.tags[0]?.name?.trim() ||
    item.categoryName?.trim() ||
    (item.kind === "NEWS" ? "خبر" : "مقاله");

  return (
    <Link
      href={articleDetailPath(item.id)}
      className="group block w-full scroll-mt-36 overflow-hidden rounded-lg border border-gray-300/50 bg-white no-underline shadow-sm transition-all duration-500 hover:-translate-y-1 hover:border-gray-200/80 hover:shadow-xl hover:shadow-gray-900/5"
    >
      <div className="flex h-28">
        <div className="relative h-full w-28 shrink-0 overflow-hidden rounded-md">
          {item.coverImageUrl ? (
            <Image
              src={item.coverImageUrl}
              alt={item.title}
              fill
              sizes="112px"
              aboveFold={priority}
              className="h-full w-full rounded-lg object-cover"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center rounded-lg bg-linear-to-br from-emerald-100 to-gray-200 text-lg font-bold text-emerald-700">
              {item.title.charAt(0) || "خ"}
            </div>
          )}
        </div>

        <div className="flex min-w-0 flex-col justify-evenly p-1">
          <div className="mb-2 flex items-center justify-between">
            <span className="inline-flex items-center gap-1 rounded-full border border-blue-100/50 bg-linear-to-r from-blue-50 to-indigo-50 px-2.5 py-1 text-xs font-semibold text-blue-700">
              {categoryLabel}
            </span>
          </div>

          <h3 className="text-balance text-sm font-bold leading-tight text-gray-900 transition-colors duration-300 group-hover:text-blue-700">
            {item.title}
          </h3>

          <div className="mt-2 flex items-center gap-3 text-xs text-gray-500">
            {item.viewCount > 0 ? (
              <span className="flex items-center gap-1">
                <Eye size={11} className="text-gray-400" />
                <span className="font-medium">
                  {item.viewCount.toLocaleString("fa-IR")}
                </span>
              </span>
            ) : (
              <span className="flex items-center gap-1">
                <MessageCircle size={11} className="text-gray-400" />
                <span className="font-medium">۰</span>
              </span>
            )}
          </div>
        </div>
      </div>
    </Link>
  );
};

"use client";

import { Image } from "@/components/app-image";
import Link from "next/link";
import { Clock, Heart } from "lucide-react";
import type { MouseEvent } from "react";

import { articleDetailPath } from "@/features/articles/api/article.utils";
import type { ArticleFeedItem } from "@/features/articles/api/article.types";
import { useSavedItem } from "@/features/saved-items/api/use-saved-item.api";
import { formatRelativeItemTime } from "@/lib/format-relative-time";
import { cn } from "@/lib/utils";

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
  const detailPath = articleDetailPath(item.id);
  const timeLabel = formatRelativeItemTime(item.displayTime);
  const { isSaved, isPending, toggle } = useSavedItem("ARTICLE", item.id, detailPath);

  const onToggleSave = (event: MouseEvent<HTMLButtonElement>) => {
    event.preventDefault();
    event.stopPropagation();
    toggle();
  };

  return (
    <div className="group relative w-full scroll-mt-36">
      <Link
        href={detailPath}
        className="block w-full overflow-hidden rounded-lg border border-gray-300/50 bg-white no-underline shadow-sm transition-all duration-500 hover:-translate-y-1 hover:border-gray-200/80 hover:shadow-xl hover:shadow-gray-900/5"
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

          <div className="flex min-w-0 flex-col justify-evenly p-1 pe-2">
            <div className="mb-2 flex items-center justify-between gap-2">
              <span className="inline-flex min-w-0 items-center gap-1 rounded-full border border-blue-100/50 bg-linear-to-r from-blue-50 to-indigo-50 px-2.5 py-1 text-xs font-semibold text-blue-700">
                <span className="truncate">{categoryLabel}</span>
              </span>
            </div>

            <h3 className="text-balance text-sm font-bold leading-tight text-gray-900 transition-colors duration-300 group-hover:text-blue-700">
              {item.title}
            </h3>

            {timeLabel ? (
              <div className="mt-2 flex items-center gap-1 text-xs text-gray-500">
                <Clock size={11} className="shrink-0 text-gray-400" />
                <span className="font-medium">{timeLabel}</span>
              </div>
            ) : null}
          </div>
        </div>
      </Link>

      <button
        type="button"
        onClick={onToggleSave}
        disabled={isPending}
        aria-label={isSaved ? "حذف از ذخیره‌ها" : "ذخیره"}
        className="absolute left-2 top-2 z-10 rounded-full bg-white/85 p-1.5 shadow-sm transition active:scale-95 disabled:opacity-60"
      >
        <Heart
          size={14}
          className={cn(isSaved ? "fill-red-600 text-red-600" : "text-gray-400")}
          strokeWidth={2}
        />
      </button>
    </div>
  );
};

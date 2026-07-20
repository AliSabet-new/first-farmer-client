"use client";

import { Image } from "@/components/app-image";
import Link from "next/link";
import { Clock, Eye } from "lucide-react";

import { articleDetailPath } from "@/features/articles/api/article.utils";
import {
  formatRelativeListingTime,
  shouldShowListingTime,
} from "@/features/ads/utils/format-relative-time";
import type { ArticleFeedItem } from "@/features/articles/api/article.types";

const CARD_ROW =
  "group flex w-full items-stretch gap-2.5 bg-white px-3 py-2 transition-colors hover:bg-gray-50/90 active:bg-gray-50";

type ArticleListCardProps = {
  item: ArticleFeedItem;
};

export const ArticleListCard = ({ item }: ArticleListCardProps) => {
  const showTime = item.displayTime && shouldShowListingTime(item.displayTime);
  const timeLabel = showTime ? formatRelativeListingTime(item.displayTime) : null;
  const initial = item.title.charAt(0) || "خ";

  return (
    <Link href={articleDetailPath(item.id)} className="block scroll-mt-36 no-underline">
      <article className={CARD_ROW}>
        <div className="flex min-h-[96px] min-w-0 flex-1 flex-col justify-between">
          <h3 className="line-clamp-2 text-[13px] font-bold leading-6 text-gray-900">{item.title}</h3>

          {(timeLabel || item.viewCount > 0) ? (
            <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-[10px] text-gray-600">
              {timeLabel ? (
                <span className="inline-flex items-center gap-1">
                  <Clock size={12} className="shrink-0" />
                  {timeLabel}
                </span>
              ) : null}
              {item.viewCount > 0 ? (
                <span className="inline-flex items-center gap-1">
                  <Eye size={12} className="shrink-0" />
                  {item.viewCount.toLocaleString("fa-IR")}
                </span>
              ) : null}
            </div>
          ) : null}
        </div>

        <div className="relative h-24 w-24 shrink-0 overflow-hidden bg-gray-100">
          {item.coverImageUrl ? (
            <Image
              src={item.coverImageUrl}
              alt={item.title}
              fill
              sizes="96px"
              className="object-cover"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center bg-gray-100 text-xl font-bold text-gray-400">
              {initial}
            </div>
          )}
        </div>
      </article>
    </Link>
  );
};

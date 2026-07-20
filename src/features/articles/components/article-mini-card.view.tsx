"use client";

import { Image } from "@/components/app-image";
import Link from "next/link";

import { articleDetailPath } from "@/features/articles/api/article.utils";
import type { ArticleFeedItem } from "@/features/articles/api/article.types";

type ArticleMiniCardProps = {
  item: ArticleFeedItem;
};

export const ArticleMiniCard = ({ item }: ArticleMiniCardProps) => {
  const initial = item.title.charAt(0) || "خ";

  return (
    <Link href={articleDetailPath(item.id)} className="block min-w-0">
      <div className="relative aspect-[4/3] w-full bg-gray-100">
        {item.coverImageUrl ? (
          <Image src={item.coverImageUrl} alt={item.title} fill sizes="160px" className="object-cover" />
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-gray-100 text-2xl font-bold text-gray-400">
            {initial}
          </div>
        )}
      </div>
      <p className="line-clamp-2 pt-2 text-xs font-bold leading-5 text-gray-900">{item.title}</p>
    </Link>
  );
};

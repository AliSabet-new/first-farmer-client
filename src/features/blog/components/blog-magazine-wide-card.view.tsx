"use client";

import Link from "next/link";
import { Clock } from "lucide-react";
import { Image } from "@/components/app-image";

import { blogTagPath } from "@/features/blog/api/blog.utils";
import type { BlogPostItem } from "@/features/blog/api/blog.types";

type BlogMagazineWideCardProps = {
  post: BlogPostItem;
  tagSlug: string;
  tagLabel: string;
};

const toFaDigits = (value: number) =>
  new Intl.NumberFormat("fa-IR", { useGrouping: false }).format(value);

export const BlogMagazineWideCard = ({
  post,
  tagSlug,
  tagLabel,
}: BlogMagazineWideCardProps) => {
  const readingLabel = `${toFaDigits(post.readingTimeMinutes)} دقیقه مطالعه`;

  return (
    <article className="group relative h-[180px] overflow-hidden rounded-xl shadow-sm">
      <Link
        href={blogTagPath(tagSlug)}
        data-blog-feed-item={String(post.id)}
        className="absolute inset-0 block"
      >
        {post.coverImageUrl ? (
          <Image
            src={post.coverImageUrl}
            alt={post.title}
            fill
            sizes="(max-width: 28rem) 100vw"
            className="object-cover transition-transform duration-700 group-hover:scale-105"
          />
        ) : (
          <div className="absolute inset-0 bg-gradient-to-br from-orange-500 to-orange-900" />
        )}

        <div
          aria-hidden
          className="absolute inset-0 bg-gradient-to-l from-black/80 via-black/50 to-transparent"
        />

        <span className="absolute right-4 top-4 rounded-full border border-gray-900/30 bg-white px-3 py-1 text-[11px] font-medium text-gray-900 shadow-sm backdrop-blur-sm">
          {tagLabel}
        </span>

        <div className="absolute inset-x-4 bottom-4 text-white">
          <h2 className="mb-2 line-clamp-2 text-base font-bold leading-snug">
            {post.title}
          </h2>
          <div className="flex items-center gap-1 text-[11px] text-white/80">
            <Clock className="size-3.5" />
            {readingLabel}
          </div>
        </div>
      </Link>
    </article>
  );
};

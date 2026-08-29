"use client";

import Link from "next/link";
import { ChevronLeft, Clock } from "lucide-react";
import { Image } from "@/components/app-image";

import {
  blogPostDetailPath,
  estimateBlogReadingTimeMinutes,
} from "@/features/blog/api/blog.utils";
import type { BlogPostItem } from "@/features/blog/api/blog.types";

type BlogMagazineWideCardProps = {
  post: BlogPostItem;
  tagLabel: string;
  ctaLabel?: string;
};

const toFaDigits = (value: number) =>
  new Intl.NumberFormat("fa-IR", { useGrouping: false }).format(value);

export const BlogMagazineWideCard = ({
  post,
  tagLabel,
  ctaLabel = "مشاهده تجربه",
}: BlogMagazineWideCardProps) => {
  const minutes = estimateBlogReadingTimeMinutes(post.excerpt);
  const readingLabel = `${toFaDigits(minutes)} دقیقه مطالعه`;

  return (
    <article className="group relative h-[180px] overflow-hidden rounded-xl shadow-sm">
      <Link href={blogPostDetailPath(post.id)} className="absolute inset-0 block">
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

        <span className="absolute right-4 top-4 rounded-full bg-white/90 px-3 py-1 text-[11px] font-medium text-gray-900 backdrop-blur-sm">
          {tagLabel}
        </span>

        <div className="absolute inset-x-4 bottom-4 text-white">
          <h2 className="mb-2 line-clamp-2 text-base font-bold leading-snug">{post.title}</h2>
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-1 text-[11px] text-white/80">
              <Clock className="size-3.5" />
              {readingLabel}
            </div>
            <span className="flex items-center gap-1 rounded-full border border-white/30 bg-white/20 px-3 py-1.5 text-[12px] font-medium backdrop-blur-md">
              {ctaLabel}
              <ChevronLeft className="size-3.5" />
            </span>
          </div>
        </div>
      </Link>
    </article>
  );
};

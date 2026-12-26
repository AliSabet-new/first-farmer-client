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
    <article className="group relative h-[196px] overflow-hidden rounded-[24px] shadow-[0_14px_32px_rgba(18,36,24,0.14)]">
      <Link href={blogTagPath(tagSlug)} className="absolute inset-0 block">
        {post.coverImageUrl ? (
          <Image
            src={post.coverImageUrl}
            alt={post.title}
            fill
            sizes="(max-width: 28rem) 100vw"
            className="object-cover transition-transform duration-700 group-hover:scale-105"
          />
        ) : (
          <div className="absolute inset-0 bg-linear-to-br from-orange-500 to-orange-900" />
        )}

        <div
          aria-hidden
          className="absolute inset-0 bg-linear-to-l from-[#07140d]/88 via-[#07140d]/48 to-transparent"
        />

        <span className="absolute right-4 top-4 rounded-full bg-white/92 px-3 py-1 text-[11px] font-semibold text-[#123d28] shadow-sm backdrop-blur-sm">
          {tagLabel}
        </span>

        <div className="absolute inset-x-4 bottom-4 text-white">
          <h2 className="mb-2 line-clamp-2 font-[kalameh] text-[17px] font-bold leading-6">
            {post.title}
          </h2>
          <div className="flex items-center gap-1 text-[11px] text-white/78">
            <Clock className="size-3.5" />
            {readingLabel}
          </div>
        </div>
      </Link>
    </article>
  );
};

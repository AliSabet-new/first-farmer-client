"use client";

import Link from "next/link";
import { Image } from "@/components/app-image";

import type {
  BlogPostItem,
  BlogTagApiItem,
} from "@/features/blog/api/blog.types";
import { blogMagazinePostClickPath } from "@/features/blog/blog-tag.helpers";

type BlogMagazineGridCardProps = {
  post: BlogPostItem;
  tag: BlogTagApiItem;
  aboveFold?: boolean;
};

export const BlogMagazineGridCard = ({
  post,
  tag,
  aboveFold = false,
}: BlogMagazineGridCardProps) => {
  const href = blogMagazinePostClickPath(post, tag);

  return (
    <article className="group relative h-[208px] overflow-hidden rounded-[22px] shadow-[0_12px_28px_rgba(18,36,24,0.12)]">
      <Link
        href={href}
        className="absolute inset-0 z-0 block"
        aria-label={post.title}
      >
        {post.coverImageUrl ? (
          <Image
            src={post.coverImageUrl}
            alt={post.title}
            fill
            aboveFold={aboveFold}
            sizes="50vw"
            className="object-cover transition-transform duration-700 group-hover:scale-105"
          />
        ) : (
          <div className="absolute inset-0 bg-linear-to-br from-stone-500 to-stone-900" />
        )}

        <div
          aria-hidden
          className="absolute inset-0 bg-linear-to-t from-[#07140d]/90 via-[#07140d]/20 to-transparent"
        />

        <span className="absolute right-2.5 top-2.5 z-10 rounded-full bg-white/92 px-2.5 py-1 text-[10px] font-semibold text-[#123d28] shadow-sm backdrop-blur-sm">
          {tag.name}
        </span>

        <div className="absolute inset-x-2.5 bottom-2.5 z-10">
          <h3 className="line-clamp-2 text-[12px] font-bold leading-5 text-white">
            {post.title}
          </h3>
        </div>
      </Link>
    </article>
  );
};

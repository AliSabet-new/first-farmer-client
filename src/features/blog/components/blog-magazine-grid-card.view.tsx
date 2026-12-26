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
    <article className="group relative h-[180px] overflow-hidden rounded-xl shadow-sm">
      <Link
        href={href}
        data-blog-feed-item={String(post.id)}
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
          <div className="absolute inset-0 bg-gradient-to-br from-stone-500 to-stone-900" />
        )}
      </Link>

      <span className="pointer-events-none absolute right-3 top-3 z-10 rounded-full border border-gray-900/30 bg-white px-3 py-1 text-[11px] font-medium text-gray-900 shadow-sm backdrop-blur-sm">
        {tag.name}
      </span>
    </article>
  );
};

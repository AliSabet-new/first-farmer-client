"use client";

import { Image } from "@/components/app-image";
import Link from "next/link";

import { blogPostDetailPath } from "@/features/blog/api/blog.utils";
import type { BlogPostItem } from "@/features/blog/api/blog.types";

type BlogSpotlightHeroProps = {
  post: BlogPostItem;
};

export const BlogSpotlightHero = ({ post }: BlogSpotlightHeroProps) => {
  return (
    <section className="relative mt-4 px-2">
      <span className="absolute left-4 top-2 z-20 rounded-full bg-newreezGreen px-2 py-1 text-[11px] font-semibold text-white">
        ویژه امروز
      </span>

      <Link href={blogPostDetailPath(post.id)} className="block">
        <div className="relative h-48 overflow-hidden rounded-xl">
          {post.coverImageUrl ? (
            <Image
              src={post.coverImageUrl}
              alt={post.title}
              fill
              priority
              sizes="(max-width: 28rem) 100vw"
              className="object-cover"
            />
          ) : (
            <div className="h-full w-full bg-gradient-to-br from-emerald-600 to-emerald-800" />
          )}

          <div
            aria-hidden
            className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/10 to-transparent"
          />

          <div className="absolute bottom-3 right-3 left-3">
            <h3 className="line-clamp-2 text-lg font-extrabold text-white">{post.title}</h3>
          </div>
        </div>
      </Link>
    </section>
  );
};

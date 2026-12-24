"use client";

import Link from "next/link";

import { blogPostDetailPath } from "@/features/blog/api/blog.utils";
import type { BlogPostItem } from "@/features/blog/api/blog.types";
import { BlogCover } from "@/features/blog/components/blog-cover.view";

type BlogMagazineHeroProps = {
  post: BlogPostItem;
  aboveFold?: boolean;
  featured?: boolean;
};

export const BlogMagazineHero = ({
  post,
  aboveFold = false,
}: BlogMagazineHeroProps) => {
  return (
    <article className="overflow-hidden rounded-[20px] border border-border/70 bg-card">
      <Link href={blogPostDetailPath(post.id)} className="block">
        <div className="relative p-3 pb-0">
          <div className="relative h-44 overflow-hidden rounded-[16px] bg-muted">
            <BlogCover
              src={post.coverImageUrl}
              alt={post.title}
              aboveFold={aboveFold}
              sizes="86vw"
            />
          </div>
        </div>

        <div className="flex flex-col gap-2 p-4">
          <h2 className="line-clamp-2 text-[17px] font-bold leading-[25px] text-foreground">
            {post.title}
          </h2>
        </div>
      </Link>
    </article>
  );
};

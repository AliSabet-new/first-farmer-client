"use client";

import Link from "next/link";
import { ChevronLeft, Play } from "lucide-react";
import { Image } from "@/components/app-image";

import {
  blogPostDetailPath,
  blogTagPath,
  estimateBlogReadingTimeMinutes,
} from "@/features/blog/api/blog.utils";
import type { BlogPostItem, BlogTagApiItem } from "@/features/blog/api/blog.types";

type BlogPodcastRowProps = {
  posts: BlogPostItem[];
  tag: BlogTagApiItem | null | undefined;
};

const toFaDigits = (value: number) =>
  new Intl.NumberFormat("fa-IR", { useGrouping: false }).format(value);

export const BlogPodcastRow = ({ posts, tag }: BlogPodcastRowProps) => {
  if (posts.length === 0) return null;

  return (
    <section className="mt-2 flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold text-gray-900">پادکست</h2>
        {tag ? (
          <Link
            href={blogTagPath(tag.slug)}
            className="flex items-center gap-1 text-[12px] font-medium text-emerald-700"
          >
            مشاهده همه
            <ChevronLeft className="size-3.5" />
          </Link>
        ) : null}
      </div>

      <div className="-mx-4 flex gap-4 overflow-x-auto px-4 pb-2 scrollbar-none">
        {posts.map((post) => {
          const minutes = estimateBlogReadingTimeMinutes(post.excerpt);
          return (
            <Link
              key={post.id}
              href={blogPostDetailPath(post.id)}
              className="group flex min-w-[120px] shrink-0 flex-col gap-2"
            >
              <div className="relative size-[120px] overflow-hidden rounded-2xl">
                {post.coverImageUrl ? (
                  <Image
                    src={post.coverImageUrl}
                    alt={post.title}
                    fill
                    sizes="120px"
                    className="object-cover transition-transform duration-500 group-hover:scale-110"
                  />
                ) : (
                  <div className="absolute inset-0 bg-gradient-to-br from-red-500 to-red-900" />
                )}
                <div className="absolute inset-0 flex items-center justify-center bg-black/20">
                  <span className="flex size-10 items-center justify-center rounded-full bg-white/90 text-emerald-700 shadow-lg">
                    <Play className="ms-0.5 size-5 fill-emerald-700" />
                  </span>
                </div>
              </div>
              <h3 className="line-clamp-1 text-[12px] font-medium text-gray-900">
                {post.title}
              </h3>
              <span className="text-[10px] text-gray-500">
                {toFaDigits(minutes)} دقیقه
              </span>
            </Link>
          );
        })}
      </div>
    </section>
  );
};

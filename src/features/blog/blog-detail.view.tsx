"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback } from "react";
import { CalendarClock, Clock, Eye, UserRound } from "lucide-react";
import { toast } from "sonner";

import { ArticlePageHeader } from "@/features/articles/components/article-page-header.view";
import { BlogDetailShimmer } from "@/features/blog/components/blog-detail-shimmer.view";
import { BlogRecommendedRow } from "@/features/blog/components/blog-recommended-row.view";
import { useBlogPostDetail } from "@/features/blog/api/use-blog-post-detail.api";
import { useBlogRecommended } from "@/features/blog/api/use-blog-recommended.api";
import { blogPostDetailPath } from "@/features/blog/api/blog.utils";
import {
  formatRelativeListingTime,
  shouldShowListingTime,
} from "@/features/ads/utils/format-relative-time";

type BlogDetailViewProps = {
  postId: number;
};

export const BlogDetailView = ({ postId }: BlogDetailViewProps) => {
  const detailPath = blogPostDetailPath(postId);
  const { post, isLoading, isError } = useBlogPostDetail(postId);
  const { items: recommended } = useBlogRecommended(postId, 8);

  const handleShare = useCallback(async () => {
    if (!post) return;

    const url = window.location.href.split("?")[0];

    try {
      if (navigator.share) {
        await navigator.share({ title: post.title, url });
        return;
      }

      await navigator.clipboard.writeText(url);
      toast.success("لینک مقاله کپی شد");
    } catch {
      // cancelled
    }
  }, [post]);

  if (isLoading) {
    return <BlogDetailShimmer />;
  }

  if (isError || !post) {
    return (
      <div className="mx-auto flex min-h-screen max-w-md flex-col items-center justify-center bg-white px-6 pb-20 text-center">
        <p className="text-sm font-semibold text-gray-800">مقاله یافت نشد</p>
        <Link href="/blog" className="mt-4 text-sm font-semibold text-newreezGreen">
          بازگشت به مجله
        </Link>
      </div>
    );
  }

  const relativeTime =
    post.displayTime && shouldShowListingTime(post.displayTime)
      ? formatRelativeListingTime(post.displayTime)
      : null;

  const paragraphs = (post.body ?? post.excerpt ?? "")
    .split(/\n+/)
    .map((part) => part.trim())
    .filter(Boolean);

  return (
    <div className="mx-auto min-h-screen max-w-md overflow-x-hidden bg-white pb-20">
      <ArticlePageHeader
        title="جزئیات مقاله"
        onShare={handleShare}
        save={{ articleId: post.id, detailPath }}
      />

      <main>
        <div className="relative aspect-[16/10] max-h-[320px] w-full overflow-hidden bg-gray-100">
          {post.coverImageUrl ? (
            <>
              <Image
                src={post.coverImageUrl}
                alt={post.title}
                fill
                priority
                sizes="(max-width: 28rem) 100vw"
                className="object-cover"
              />
              <div
                aria-hidden
                className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent"
              />
            </>
          ) : (
            <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-emerald-100 to-gray-200">
              <span className="text-4xl font-bold text-emerald-700/80">
                {post.title.charAt(0) || "م"}
              </span>
            </div>
          )}
        </div>

        <article className="px-5 py-6">
          <div className="mb-4 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-gray-500">
            {post.categoryName ? (
              <span className="font-semibold text-newreezGreen">{post.categoryName}</span>
            ) : null}
            <span className="inline-flex items-center gap-1">
              <CalendarClock size={12} />
              {post.readingTimeMinutes.toLocaleString("fa-IR")} دقیقه مطالعه
            </span>
          </div>

          <h2 className="mb-4 text-lg font-bold leading-8 text-gray-900">{post.title}</h2>

          <div className="mb-6 flex flex-wrap items-center gap-x-4 gap-y-2 border-b border-gray-100 pb-4 text-xs text-gray-500">
            <span className="inline-flex items-center gap-1.5">
              <Clock size={14} />
              {post.dateLabel}
              {relativeTime ? ` · ${relativeTime}` : ""}
            </span>
            {post.viewCount > 0 ? (
              <span className="inline-flex items-center gap-1.5">
                <Eye size={14} />
                {post.viewCount.toLocaleString("fa-IR")} بازدید
              </span>
            ) : null}
            {post.authorName ? (
              <span className="inline-flex items-center gap-1.5">
                <UserRound size={14} />
                {post.authorName}
              </span>
            ) : null}
          </div>

          {post.excerpt && post.excerpt !== post.body ? (
            <p className="mb-5 text-sm font-medium leading-8 text-gray-700">{post.excerpt}</p>
          ) : null}

          <div className="space-y-4 text-sm leading-8 text-gray-700">
            {paragraphs.length > 0 ? (
              paragraphs.map((paragraph, index) => (
                <p key={index} className="text-justify whitespace-pre-wrap">
                  {paragraph}
                </p>
              ))
            ) : (
              <p className="text-gray-500">متنی برای این مقاله ثبت نشده است.</p>
            )}
          </div>
        </article>

        {recommended.length > 0 ? (
          <section className="w-full max-w-full overflow-x-hidden border-t border-gray-100 px-5 py-6">
            <div className="mb-4 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span aria-hidden className="block h-5 w-1 rounded-full bg-newreezGreen" />
                <h3 className="text-sm font-semibold text-gray-900">مقالات مشابه</h3>
              </div>
              <Link href="/blog" className="text-sm text-newreezGreen">
                مشاهده همه
              </Link>
            </div>
            <BlogRecommendedRow items={recommended} spaceBetween={16} className="!px-0" />
          </section>
        ) : null}
      </main>
    </div>
  );
};

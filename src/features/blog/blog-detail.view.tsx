"use client";

import { Image } from "@/components/app-image";
import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import { CalendarClock, Clock, Copy, Share2, X } from "lucide-react";
import { toast } from "sonner";

import { MobileTabBarWithSuspense } from "@/components/mobile-tab-bar";
import { ArticlePageHeader } from "@/features/articles/components/article-page-header.view";
import { ArticleBodyView } from "@/features/articles/components/article-body.view";
import { BlogDetailShimmer } from "@/features/blog/components/blog-detail-shimmer.view";
import { BlogPodcastPlayerView } from "@/features/blog/components/podcast-player/blog-podcast-player.view";
import { BlogRecommendedRow } from "@/features/blog/components/blog-recommended-row.view";
import { useBlogPostDetail } from "@/features/blog/api/use-blog-post-detail.api";
import { useBlogRecommended } from "@/features/blog/api/use-blog-recommended.api";
import { blogPostDetailPath, blogTagPath } from "@/features/blog/api/blog.utils";
import { buildBlogShareMessage } from "@/features/blog/blog-share";
import { isPodcastTag } from "@/features/blog/blog-tag.helpers";

type BlogDetailViewProps = {
  postId: number;
};

export const BlogDetailView = ({ postId }: BlogDetailViewProps) => {
  const detailPath = blogPostDetailPath(postId);
  const { post, isLoading, isError } = useBlogPostDetail(postId);
  const { items: recommended } = useBlogRecommended(postId, 8);
  const [shareOpen, setShareOpen] = useState(false);

  const podcastTag = useMemo(
    () => post?.tags.find((tag) => isPodcastTag(tag)) ?? null,
    [post?.tags],
  );

  const similarTagSlug = useMemo(() => {
    if (!post?.tags.length) return null;
    const contentTag =
      post.tags.find((tag) => !isPodcastTag(tag)) ?? post.tags[0] ?? null;
    return contentTag?.slug?.trim() || null;
  }, [post?.tags]);

  useEffect(() => {
    if (!shareOpen) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setShareOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [shareOpen]);

  const getShareUrl = useCallback(() => {
    if (typeof window === "undefined") return "";
    return window.location.href.split("?")[0];
  }, []);

  const handleShare = useCallback(() => {
    if (!post) return;
    setShareOpen(true);
  }, [post]);

  const getShareMessage = useCallback(() => {
    if (!post) return "";
    return buildBlogShareMessage(post.title, getShareUrl());
  }, [getShareUrl, post]);

  const copyLink = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(getShareMessage());
      toast.success("متن اشتراک کپی شد");
      setShareOpen(false);
    } catch {
      toast.error("کپی متن ناموفق بود");
    }
  }, [getShareMessage]);

  const shareWhatsApp = useCallback(() => {
    const message = getShareMessage();
    if (!message) return;
    window.open(
      `https://wa.me/?text=${encodeURIComponent(message)}`,
      "_blank",
      "noopener,noreferrer",
    );
    setShareOpen(false);
  }, [getShareMessage]);

  const shareTelegram = useCallback(() => {
    const message = getShareMessage();
    if (!message) return;
    window.open(
      `https://t.me/share/url?text=${encodeURIComponent(message)}`,
      "_blank",
      "noopener,noreferrer",
    );
    setShareOpen(false);
  }, [getShareMessage]);

  if (isLoading) {
    return (
      <>
        <BlogDetailShimmer />
        <MobileTabBarWithSuspense reserveSpace={false} />
      </>
    );
  }

  if (isError || !post) {
    return (
      <>
        <div className="mx-auto flex min-h-screen max-w-md flex-col items-center justify-center bg-white px-6 pb-28 text-center">
          <p className="text-sm font-semibold text-gray-800">مقاله یافت نشد</p>
          <Link href="/blog" className="mt-4 text-sm font-semibold text-newreezGreen">
            بازگشت به مقالات
          </Link>
        </div>
        <MobileTabBarWithSuspense reserveSpace={false} />
      </>
    );
  }

  // Media episode page only when real audio/video is attached; otherwise plain article.
  if (post.audioUrl || post.videoPublicId || post.videoPlayback) {
    return (
      <>
        <BlogPodcastPlayerView
          post={post}
          podcastTagSlug={podcastTag?.slug ?? "podcast"}
          recommended={recommended}
        />
        <MobileTabBarWithSuspense reserveSpace={false} />
      </>
    );
  }

  return (
    <>
    <div className="mx-auto min-h-screen max-w-md overflow-x-hidden bg-white pb-28">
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
            {post.tags.length > 0 ? (
              <div className="flex flex-wrap gap-1.5">
                {post.tags.map((tag) => (
                  <Link
                    key={tag.id}
                    href={blogTagPath(tag.slug)}
                    className="rounded-full bg-emerald-50 px-2.5 py-0.5 font-medium text-emerald-700"
                  >
                    {tag.name}
                  </Link>
                ))}
              </div>
            ) : null}
          </div>

          <h2 className="mb-4 text-lg font-bold leading-8 text-gray-900">{post.title}</h2>

          <div className="mb-6 flex flex-wrap items-center gap-x-4 gap-y-2 border-b border-gray-100 pb-4 text-xs text-gray-500">
            <span className="inline-flex items-center gap-1.5">
              <Clock size={14} />
              {post.dateLabel}
            </span>

            <span className="inline-flex items-center gap-1">
              <CalendarClock size={12} />
              {post.readingTimeMinutes.toLocaleString("fa-IR")} دقیقه مطالعه
            </span>
          </div>

          {post.excerpt && post.excerpt !== post.body ? (
            <p className="mb-5 text-sm font-medium leading-8 text-gray-700">{post.excerpt}</p>
          ) : null}

          <ArticleBodyView body={post.body} />
        </article>

        {recommended.length > 0 ? (
          <section className="w-full max-w-full overflow-x-hidden border-t border-gray-100 px-5 py-6">
            <div className="mb-4 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span aria-hidden className="block h-5 w-1 rounded-full bg-newreezGreen" />
                <h3 className="text-sm font-semibold text-gray-900">مقالات مشابه</h3>
              </div>
              <Link
                href={similarTagSlug ? blogTagPath(similarTagSlug) : "/blog"}
                className="text-sm text-newreezGreen"
              >
                مشاهده همه
              </Link>
            </div>
            <BlogRecommendedRow items={recommended} spaceBetween={16} className="!px-0" />
          </section>
        ) : null}
      </main>

      {shareOpen ? (
        <div className="fixed inset-0 z-[500] flex items-end justify-center bg-black/40 p-4" role="dialog" aria-modal="true">
          <button
            type="button"
            className="absolute inset-0 cursor-default"
            aria-label="بستن"
            onClick={() => setShareOpen(false)}
          />
          <div className="relative z-10 w-full max-w-md rounded-2xl bg-white p-4 shadow-xl">
            <div className="mb-3 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Share2 size={16} className="text-newreezGreen" />
                <p className="text-sm font-semibold text-gray-900">اشتراک‌گذاری مقاله</p>
              </div>
              <button
                type="button"
                onClick={() => setShareOpen(false)}
                className="rounded-full p-1.5 text-gray-500 hover:bg-gray-100"
                aria-label="بستن"
              >
                <X size={16} />
              </button>
            </div>

            <div className="grid gap-2">
              <button
                type="button"
                onClick={shareWhatsApp}
                className="flex items-center justify-between rounded-xl bg-[#25D366]/10 px-4 py-3 text-sm font-semibold text-[#128C7E]"
              >
                واتساپ
                <span className="text-xs font-medium opacity-80">WhatsApp</span>
              </button>
              <button
                type="button"
                onClick={shareTelegram}
                className="flex items-center justify-between rounded-xl bg-[#229ED9]/10 px-4 py-3 text-sm font-semibold text-[#229ED9]"
              >
                تلگرام
                <span className="text-xs font-medium opacity-80">Telegram</span>
              </button>
              <button
                type="button"
                onClick={() => void copyLink()}
                className="flex items-center justify-between rounded-xl bg-gray-50 px-4 py-3 text-sm font-semibold text-gray-800"
              >
                کپی متن اشتراک
                <Copy size={16} className="text-gray-500" />
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
    <MobileTabBarWithSuspense reserveSpace={false} />
    </>
  );
};

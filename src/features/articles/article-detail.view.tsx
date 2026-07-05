"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback } from "react";
import { CalendarClock, Clock, Eye, UserRound } from "lucide-react";
import { Swiper, SwiperSlide } from "swiper/react";
import { toast } from "sonner";

import { ArticleDetailShimmer } from "@/features/articles/components/article-detail-shimmer.view";
import { ArticleMiniCard } from "@/features/articles/components/article-mini-card.view";
import { ArticlePageHeader } from "@/features/articles/components/article-page-header.view";
import { useArticleDetail } from "@/features/articles/api/use-article-detail.api";
import { useArticlesFeed } from "@/features/articles/api/use-articles-feed.api";
import { articleDetailPath } from "@/features/articles/api/article.utils";
import {
  formatRelativeListingTime,
  shouldShowListingTime,
} from "@/features/ads/utils/format-relative-time";

import "swiper/css";

type ArticleDetailViewProps = {
  articleId: number;
};

export const ArticleDetailView = ({ articleId }: ArticleDetailViewProps) => {
  const detailPath = articleDetailPath(articleId);
  const { article, isLoading, isError } = useArticleDetail(articleId);
  const { items: allArticles } = useArticlesFeed();

  const relatedArticles = allArticles.filter((item) => item.id !== articleId).slice(0, 8);

  const handleShare = useCallback(async () => {
    if (!article) return;

    const url = window.location.href.split("?")[0];

    try {
      if (navigator.share) {
        await navigator.share({ title: article.title, url });
        return;
      }

      await navigator.clipboard.writeText(url);
      toast.success("لینک خبر کپی شد");
    } catch {
      // cancelled
    }
  }, [article]);

  if (isLoading) {
    return <ArticleDetailShimmer />;
  }

  if (isError || !article) {
    return (
      <div className="mx-auto flex min-h-screen max-w-md flex-col items-center justify-center bg-white px-6 pb-20 text-center">
        <p className="text-sm font-semibold text-gray-800">خبر یافت نشد</p>
        <Link href="/news" className="mt-4 text-sm font-semibold text-newreezGreen">
          بازگشت به اخبار
        </Link>
      </div>
    );
  }

  const relativeTime =
    article.displayTime && shouldShowListingTime(article.displayTime)
      ? formatRelativeListingTime(article.displayTime)
      : null;

  const paragraphs = (article.body ?? article.excerpt ?? "")
    .split(/\n+/)
    .map((part) => part.trim())
    .filter(Boolean);

  return (
    <div className="mx-auto min-h-screen max-w-md overflow-x-hidden bg-white pb-20">
      <ArticlePageHeader
        title="جزئیات خبر"
        onShare={handleShare}
        save={{ articleId: article.id, detailPath }}
      />

      <main>
        <div className="relative aspect-[16/10] max-h-[320px] w-full overflow-hidden bg-gray-100">
          {article.coverImageUrl ? (
            <>
              <Image
                src={article.coverImageUrl}
                alt={article.title}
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
                {article.title.charAt(0) || "خ"}
              </span>
            </div>
          )}
        </div>

        <article className="px-5 py-6">
          <div className="mb-4 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-gray-500">
            {article.categoryName ? (
              <span className="font-semibold text-newreezGreen">{article.categoryName}</span>
            ) : null}
            <span className="inline-flex items-center gap-1">
              <CalendarClock size={12} />
              {article.readingTimeMinutes.toLocaleString("fa-IR")} دقیقه مطالعه
            </span>
          </div>

          <h2 className="mb-4 text-lg font-bold leading-8 text-gray-900">{article.title}</h2>

          <div className="mb-6 flex flex-wrap items-center gap-x-4 gap-y-2 border-b border-gray-100 pb-4 text-xs text-gray-500">
            <span className="inline-flex items-center gap-1.5">
              <Clock size={14} />
              {article.dateLabel}
              {relativeTime ? ` · ${relativeTime}` : ""}
            </span>
            {article.viewCount > 0 ? (
              <span className="inline-flex items-center gap-1.5">
                <Eye size={14} />
                {article.viewCount.toLocaleString("fa-IR")} بازدید
              </span>
            ) : null}
            {article.authorName ? (
              <span className="inline-flex items-center gap-1.5">
                <UserRound size={14} />
                {article.authorName}
              </span>
            ) : null}
          </div>

          {article.excerpt && article.excerpt !== article.body ? (
            <p className="mb-5 text-sm font-medium leading-8 text-gray-700">{article.excerpt}</p>
          ) : null}

          <div className="space-y-4 text-sm leading-8 text-gray-700">
            {paragraphs.length > 0 ? (
              paragraphs.map((paragraph, index) => (
                <p key={index} className="text-justify whitespace-pre-wrap">
                  {paragraph}
                </p>
              ))
            ) : (
              <p className="text-gray-500">متنی برای این خبر ثبت نشده است.</p>
            )}
          </div>
        </article>

        {relatedArticles.length > 0 ? (
          <section className="w-full max-w-full overflow-x-hidden border-t border-gray-100 px-5 py-6">
            <div className="mb-4 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span aria-hidden className="block h-5 w-1 rounded-full bg-newreezGreen" />
                <h3 className="text-sm font-semibold text-gray-900">اخبار مرتبط</h3>
              </div>
              <Link href="/news" className="text-sm text-newreezGreen">
                مشاهده همه
              </Link>
            </div>
            <Swiper
              spaceBetween={12}
              slidesPerView={2.15}
              dir="rtl"
              className="w-full max-w-full [&_.swiper-slide]:!h-auto [&_.swiper-wrapper]:!h-auto"
            >
              {relatedArticles.map((item) => (
                <SwiperSlide key={item.id}>
                  <ArticleMiniCard item={item} />
                </SwiperSlide>
              ))}
            </Swiper>
          </section>
        ) : null}
      </main>
    </div>
  );
};

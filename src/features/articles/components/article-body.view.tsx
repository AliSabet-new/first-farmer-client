"use client";

import { useMemo } from "react";

import { ArticleInlineVideo } from "@/features/articles/components/article-inline-video.view";
import {
  extractArticleVideoPublicIds,
  isArticleHtmlBody,
  plainTextFromArticleBody,
  resolveArticleBodyHtml,
  splitArticleBodyByVideoMarkers,
  stripOrphanArticleVideoPosters,
} from "@/features/articles/utils/article-body-html.utils";
import { useVideoEmbeds } from "@/features/video/api/use-video-embed.api";

import "ckeditor5/ckeditor5-content.css";
import "@/features/articles/styles/article-content.css";

export { isArticleHtmlBody, plainTextFromArticleBody };

type ArticleBodyViewProps = {
  body: string | null | undefined;
  className?: string;
};

const contentClassName = "article-content ck-content";

export const ArticleBodyView = ({ body, className = "" }: ArticleBodyViewProps) => {
  const videoIds = useMemo(() => extractArticleVideoPublicIds(body), [body]);
  const { data: embedVideos = [], isLoading: embedsLoading } = useVideoEmbeds(videoIds);

  const embedById = useMemo(() => {
    const map = new Map<string, (typeof embedVideos)[number]>();
    for (const item of embedVideos) map.set(item.publicId, item);
    return map;
  }, [embedVideos]);

  const segments = useMemo(() => {
    if (!body?.trim() || !isArticleHtmlBody(body)) return null;
    return splitArticleBodyByVideoMarkers(body);
  }, [body]);

  const hasVideoMarkers = Boolean(segments?.some((segment) => segment.type === "video"));

  if (!body?.trim()) {
    return <p className="text-gray-500">متنی برای این مقاله ثبت نشده است.</p>;
  }

  if (isArticleHtmlBody(body) && hasVideoMarkers && segments) {
    return (
      <div className={`space-y-4 ${className}`} dir="rtl">
        {segments.map((segment, index) => {
          if (segment.type === "video") {
            const prefetched = embedById.get(segment.publicId) ?? null;
            return (
              <ArticleInlineVideo
                key={`video-${segment.publicId}-${index}`}
                publicId={segment.publicId}
                video={prefetched}
                parentLoading={embedsLoading}
                managed
              />
            );
          }

          const html = stripOrphanArticleVideoPosters(resolveArticleBodyHtml(segment.html));
          if (!html.trim()) return null;

          return (
            <div
              key={`html-${index}`}
              className={`${contentClassName} flow-root`}
              dangerouslySetInnerHTML={{ __html: html }}
            />
          );
        })}
      </div>
    );
  }

  if (isArticleHtmlBody(body)) {
    return (
      <div
        dir="rtl"
        className={`${contentClassName} ${className}`}
        dangerouslySetInnerHTML={{ __html: resolveArticleBodyHtml(body) }}
      />
    );
  }

  const paragraphs = body
    .split(/\n+/)
    .map((part) => part.trim())
    .filter(Boolean);

  return (
    <div className={`space-y-4 text-sm leading-8 text-gray-700 ${className}`}>
      {paragraphs.map((paragraph, index) => (
        <p key={index} className="text-justify whitespace-pre-wrap">
          {paragraph}
        </p>
      ))}
    </div>
  );
};

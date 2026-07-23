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

export { isArticleHtmlBody, plainTextFromArticleBody };

type ArticleBodyViewProps = {
  body: string | null | undefined;
  className?: string;
};

const proseClassName =
  "prose prose-sm max-w-none text-justify leading-8 text-gray-700 prose-headings:font-bold prose-headings:text-gray-900 prose-a:text-emerald-700 prose-blockquote:border-r-4 prose-blockquote:border-emerald-500 prose-blockquote:pr-3 prose-img:my-4 prose-img:max-w-full prose-img:h-auto prose-img:rounded-lg";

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
      <div className={`space-y-1 ${className}`} dir="rtl">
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
                width={segment.width}
                align={segment.align}
              />
            );
          }

          const html = stripOrphanArticleVideoPosters(resolveArticleBodyHtml(segment.html));
          if (!html.trim()) return null;

          return (
            <div
              key={`html-${index}`}
              className={proseClassName}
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
        className={`${proseClassName} ${className}`}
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

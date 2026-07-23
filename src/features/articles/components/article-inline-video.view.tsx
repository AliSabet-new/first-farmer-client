"use client";

import { Clapperboard } from "lucide-react";

import { ListingVideoPlayer } from "@/features/video/components/listing-video-player.view";
import { useVideoEmbed } from "@/features/video/api/use-video-embed.api";
import type { ListingVideo } from "@/features/video/api/video.types";
import {
  buildArticleVideoWrapperStyle,
  type ArticleImageAlign,
} from "@/features/articles/utils/article-body-html.utils";
import { cn } from "@/lib/utils";

type ArticleInlineVideoProps = {
  publicId: string;
  /** Prefetched embed from parent bulk lookup. */
  video?: ListingVideo | null;
  /** Parent is resolving embeds (bulk). */
  parentLoading?: boolean;
  /** When true, never self-fetch — parent owns loading/error. */
  managed?: boolean;
  width?: number;
  align?: ArticleImageAlign;
  className?: string;
};

export const ArticleInlineVideo = ({
  publicId,
  video: prefetched = null,
  parentLoading = false,
  managed = false,
  width = 100,
  align = "center",
  className,
}: ArticleInlineVideoProps) => {
  const shouldFetch = !managed && !prefetched;
  const { data: fetched, isLoading, isError } = useVideoEmbed(shouldFetch ? publicId : null);
  const video = prefetched ?? fetched ?? null;
  const loading = managed ? parentLoading : Boolean(isLoading);
  const failed = !loading && (managed ? !video : isError || !video);
  const wrapperStyle = buildArticleVideoWrapperStyle(width, align);

  return (
    <div
      className={cn("article-inline-video-host overflow-hidden rounded-lg", className)}
      style={wrapperStyle}
      data-video-public-id={publicId}
    >
      {loading ? (
        <div
          className="relative aspect-video w-full animate-pulse bg-linear-to-br from-slate-200 to-slate-300"
          aria-busy
          aria-label="در حال بارگذاری ویدیو"
        >
          <span className="absolute inset-0 flex items-center justify-center text-slate-500">
            <Clapperboard className="size-8 opacity-60" />
          </span>
        </div>
      ) : null}

      {!loading && failed ? (
        <div className="flex aspect-video w-full flex-col items-center justify-center gap-2 bg-slate-100 px-4 text-center">
          <Clapperboard className="size-7 text-slate-400" />
          <p className="text-xs font-medium text-slate-600">ویدیو در دسترس نیست</p>
        </div>
      ) : null}

      {!loading && video ? (
        <ListingVideoPlayer
          video={video}
          className="aspect-video w-full overflow-hidden rounded-lg bg-black"
          controls
          playsInline
          poster={video.thumbnailUrl}
        />
      ) : null}
    </div>
  );
};

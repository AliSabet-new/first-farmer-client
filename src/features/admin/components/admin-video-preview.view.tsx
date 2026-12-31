"use client";

import { useEffect, useState } from "react";
import { Clapperboard, Download, Play } from "lucide-react";

import { Image } from "@/components/app-image";
import { Button } from "@/components/ui/button";
import { API_URL } from "@/constants";
import { refreshAccessToken } from "@/lib/api-client";
import { cn } from "@/lib/utils";
import type { ListingVideo } from "@/features/video/api/video.types";
import { ListingVideoPlayer } from "@/features/video/components/listing-video-player.view";
import { formatVideoDuration } from "@/features/video/utils/video-format.utils";

const resolveAdminApiBase = () => {
  const publicApi = API_URL?.replace(/\/$/, "") || "/api/v1";

  if (typeof window !== "undefined") {
    if (publicApi.startsWith("http")) {
      try {
        const path = new URL(publicApi).pathname.replace(/\/$/, "") || "/api/v1";
        return `${window.location.origin}${path.startsWith("/") ? path : `/${path}`}`;
      } catch {
        return `${window.location.origin}/api/v1`;
      }
    }
    return `${window.location.origin}${publicApi.startsWith("/") ? publicApi : `/${publicApi}`}`;
  }

  return publicApi;
};

const triggerBrowserDownload = (blob: Blob, filename: string) => {
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  URL.revokeObjectURL(url);
};

export const adminVideoDownloadName = (video: Pick<ListingVideo, "publicId" | "title">) => {
  const safeTitle = (video.title?.trim() || video.publicId).replace(/[\\/:*?"<>|]+/g, "-").slice(0, 80);
  return `${safeTitle || video.publicId}.mp4`;
};

export const toAdminListingVideo = (
  row: Record<string, unknown> | ListingVideo | null | undefined,
): ListingVideo | null => {
  if (!row || typeof row !== "object") return null;
  const publicId = String((row as ListingVideo).publicId ?? "").trim();
  if (!publicId) return null;

  const source = row as Partial<ListingVideo> & Record<string, unknown>;
  return {
    publicId,
    title: (source.title as string | null | undefined) ?? null,
    description: (source.description as string | null | undefined) ?? null,
    status: (source.status as ListingVideo["status"] | undefined) ?? "ready",
    playerUrl: (source.playerUrl as string | null | undefined) ?? null,
    hlsUrl: (source.hlsUrl as string | null | undefined) ?? null,
    mp4Url: (source.mp4Url as string | null | undefined) ?? null,
    thumbnailUrl: (source.thumbnailUrl as string | null | undefined) ?? null,
    durationSec:
      typeof source.durationSec === "number"
        ? source.durationSec
        : source.durationSec != null
          ? Number(source.durationSec) || null
          : null,
    publishedAt: (source.publishedAt as string | null | undefined) ?? null,
    viewCount: typeof source.viewCount === "number" ? source.viewCount : undefined,
    tags: Array.isArray(source.tags) ? source.tags : undefined,
  };
};

const fetchBlobOrThrow = async (url: string, withCredentials: boolean) => {
  const execute = () =>
    fetch(url, {
      credentials: withCredentials ? "include" : "omit",
      cache: "no-store",
    });

  let response = await execute();
  if (withCredentials && response.status === 401) {
    const refreshed = await refreshAccessToken();
    if (refreshed === "ok") response = await execute();
  }

  if (!response.ok) {
    const body = (await response.json().catch(() => null)) as { message?: string } | null;
    throw new Error(body?.message || "دانلود ویدیو ناموفق بود.");
  }

  const blob = await response.blob();
  if (!blob.size || blob.type.includes("application/json")) {
    throw new Error("دانلود ویدیو ناموفق بود.");
  }
  return blob;
};

export const downloadAdminVideoFile = async (
  video: Pick<ListingVideo, "publicId" | "title" | "mp4Url">,
) => {
  const filename = adminVideoDownloadName(video);
  const proxyUrl = `${resolveAdminApiBase()}/admin/videos/${video.publicId}/download`;

  try {
    const blob = await fetchBlobOrThrow(proxyUrl, true);
    triggerBrowserDownload(blob, filename);
    return;
  } catch (proxyError) {
    const direct = video.mp4Url?.trim();
    if (!direct) {
      throw proxyError instanceof Error ? proxyError : new Error("دانلود ویدیو ناموفق بود.");
    }

    try {
      const blob = await fetchBlobOrThrow(direct, false);
      triggerBrowserDownload(blob, filename);
      return;
    } catch {
      if (/^https?:\/\//i.test(direct)) {
        window.open(direct, "_blank", "noopener,noreferrer");
        return;
      }
      throw proxyError instanceof Error ? proxyError : new Error("دانلود ویدیو ناموفق بود.");
    }
  }
};

type AdminVideoThumbProps = {
  video: ListingVideo | null;
  onPreview?: () => void;
  className?: string;
};

export const AdminVideoThumb = ({ video, onPreview, className }: AdminVideoThumbProps) => {
  const duration = formatVideoDuration(video?.durationSec);
  const canPreview = Boolean(video?.publicId && video.status === "ready" && onPreview);
  const [thumbFailed, setThumbFailed] = useState(false);

  useEffect(() => {
    setThumbFailed(false);
  }, [video?.thumbnailUrl]);

  return (
    <button
      type="button"
      disabled={!canPreview}
      onClick={(event) => {
        event.stopPropagation();
        if (!canPreview) return;
        onPreview?.();
      }}
      className={cn(
        "relative block h-14 w-24 overflow-hidden rounded-md bg-slate-900 text-white/60",
        canPreview ? "cursor-pointer hover:opacity-90" : "cursor-default",
        className,
      )}
      aria-label={canPreview ? "پیش‌نمایش ویدیو" : "ویدیو آماده نیست"}
    >
      {video?.thumbnailUrl && !thumbFailed ? (
        <Image
          src={video.thumbnailUrl}
          alt=""
          fill
          sizes="96px"
          unoptimized
          className="object-cover"
          onError={() => setThumbFailed(true)}
        />
      ) : (
        <span className="absolute inset-0 flex items-center justify-center">
          <Clapperboard className="size-5" />
        </span>
      )}
      {canPreview ? (
        <span className="absolute inset-0 flex items-center justify-center bg-black/25">
          <Play className="size-5 fill-white text-white" />
        </span>
      ) : null}
      {duration ? (
        <span className="absolute bottom-1 inset-s-1 rounded bg-black/70 px-1 py-0.5 text-[10px] font-medium text-white">
          {duration}
        </span>
      ) : null}
    </button>
  );
};

type AdminVideoPreviewPanelProps = {
  video: ListingVideo;
  downloading?: boolean;
  onDownload?: () => void;
};

export const AdminVideoPreviewPanel = ({
  video,
  downloading = false,
  onDownload,
}: AdminVideoPreviewPanelProps) => {
  const canPlay = video.status === "ready";
  const canDownload = canPlay && Boolean(onDownload);
  const [mp4Failed, setMp4Failed] = useState(false);
  const mp4Url = video.mp4Url?.trim() || null;

  useEffect(() => {
    setMp4Failed(false);
  }, [video.publicId, mp4Url]);

  const fallbackVideo = mp4Failed ? { ...video, mp4Url: null } : video;

  return (
    <div className="space-y-2">
      <div className="overflow-hidden rounded-xl border border-border bg-black">
        {canPlay && mp4Url && !mp4Failed ? (
          <video
            key={`${video.publicId}|${mp4Url}`}
            src={mp4Url}
            controls
            playsInline
            preload="metadata"
            poster={video.thumbnailUrl ?? undefined}
            onError={() => setMp4Failed(true)}
            className="aspect-video w-full bg-black object-contain"
          />
        ) : canPlay ? (
          <ListingVideoPlayer video={fallbackVideo} layout="intrinsic" controls poster={video.thumbnailUrl} />
        ) : (
          <div className="flex aspect-video w-full flex-col items-center justify-center gap-2 text-white/70">
            <Clapperboard className="size-8 opacity-50" />
            <p className="text-sm">ویدیو هنوز آماده پخش نیست.</p>
          </div>
        )}
      </div>
      {canDownload ? (
        <Button
          type="button"
          variant="outline"
          className="w-full gap-2"
          disabled={downloading}
          onClick={() => onDownload?.()}
        >
          <Download className="size-4" />
          دانلود ویدیو
        </Button>
      ) : null}
    </div>
  );
};

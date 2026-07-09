"use client";

import { useEffect, useRef, useState } from "react";
import { Loader2, Play } from "lucide-react";

import { cn } from "@/lib/utils";
import type { ListingVideo } from "@/features/video/api/video.types";
import {
  isDirectVideoPlaybackUrl,
  isEmbedPlayerUrl,
  isHlsPlaybackUrl,
  resolveListingEmbedUrl,
} from "@/features/video/utils/listing-video.utils";

type ListingVideoPlayerProps = {
  video: ListingVideo;
  className?: string;
  autoPlay?: boolean;
  controls?: boolean;
  playsInline?: boolean;
  poster?: string | null;
  onEnded?: () => void;
};

const canPlayHlsNatively = () => {
  if (typeof document === "undefined") return false;
  const probe = document.createElement("video");
  return probe.canPlayType("application/vnd.apple.mpegurl") !== "";
};

export const ListingVideoPlayer = ({
  video,
  className,
  autoPlay = false,
  controls = true,
  playsInline = true,
  poster,
  onEnded,
}: ListingVideoPlayerProps) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [hlsReady, setHlsReady] = useState(false);
  const [hlsFailed, setHlsFailed] = useState(false);

  const mp4Url =
    video.mp4Url && isDirectVideoPlaybackUrl(video.mp4Url) ? video.mp4Url : null;
  const hlsUrl = video.hlsUrl && isHlsPlaybackUrl(video.hlsUrl) ? video.hlsUrl : null;
  const embedUrl = resolveListingEmbedUrl(video);
  const useNativeHls = Boolean(hlsUrl && canPlayHlsNatively());
  const useHlsJs = Boolean(hlsUrl && !useNativeHls && !hlsFailed);
  const showEmbed = Boolean(embedUrl && isEmbedPlayerUrl(embedUrl) && !mp4Url && (!hlsUrl || hlsFailed));

  useEffect(() => {
    setHlsReady(false);
    setHlsFailed(false);
  }, [video.publicId, mp4Url, hlsUrl, embedUrl]);

  useEffect(() => {
    const element = videoRef.current;
    if (!element || !useHlsJs || !hlsUrl) return;

    let hlsInstance: { destroy: () => void } | null = null;
    let cancelled = false;

    const attach = async () => {
      try {
        const { default: Hls } = await import("hls.js");
        if (cancelled) return;

        if (!Hls.isSupported()) {
          setHlsFailed(true);
          return;
        }

        const hls = new Hls();
        hlsInstance = hls;
        hls.on(Hls.Events.MANIFEST_PARSED, () => {
          if (cancelled) return;
          setHlsReady(true);
          if (autoPlay) element.play().catch(() => {});
        });
        hls.on(Hls.Events.ERROR, (_event, data) => {
          if (!data.fatal) return;
          setHlsFailed(true);
          hls.destroy();
        });
        hls.loadSource(hlsUrl);
        hls.attachMedia(element);
      } catch {
        if (!cancelled) setHlsFailed(true);
      }
    };

    void attach();

    return () => {
      cancelled = true;
      hlsInstance?.destroy();
    };
  }, [autoPlay, hlsUrl, useHlsJs]);

  if (mp4Url) {
    return (
      <div className={cn("relative h-full w-full min-h-40 bg-black", className)}>
        <video
          src={mp4Url}
          controls={controls}
          autoPlay={autoPlay}
          playsInline={playsInline}
          preload="metadata"
          poster={poster ?? video.thumbnailUrl ?? undefined}
          onEnded={onEnded}
          className="absolute inset-0 h-full w-full object-contain"
        />
      </div>
    );
  }

  if (showEmbed && embedUrl) {
    return (
      <div className={cn("relative h-full w-full min-h-40 bg-black", className)}>
        <iframe
          src={embedUrl}
          title={video.title ?? "ویدیو"}
          allow="autoplay; fullscreen; picture-in-picture"
          allowFullScreen
          className="absolute inset-0 h-full w-full border-0"
        />
      </div>
    );
  }

  if (hlsUrl && (useNativeHls || useHlsJs)) {
    const waitingForHls = useHlsJs && !hlsReady;

    return (
      <div className={cn("relative h-full w-full min-h-40 bg-black", className)}>
        {waitingForHls ? (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 text-white/80">
            <Loader2 className="size-8 animate-spin" />
            <span className="text-xs">در حال آماده‌سازی پخش…</span>
          </div>
        ) : null}
        <video
          ref={videoRef}
          src={useNativeHls ? hlsUrl : undefined}
          controls={controls && !waitingForHls}
          autoPlay={autoPlay && !waitingForHls}
          playsInline={playsInline}
          preload="metadata"
          poster={poster ?? video.thumbnailUrl ?? undefined}
          onEnded={onEnded}
          className={cn(
            "absolute inset-0 h-full w-full object-contain",
            waitingForHls && "pointer-events-none opacity-0",
          )}
        />
      </div>
    );
  }

  if (embedUrl && isEmbedPlayerUrl(embedUrl)) {
    return (
      <div className={cn("relative h-full w-full min-h-40 bg-black", className)}>
        <iframe
          src={embedUrl}
          title={video.title ?? "ویدیو"}
          allow="autoplay; fullscreen; picture-in-picture"
          allowFullScreen
          className="absolute inset-0 h-full w-full border-0"
        />
      </div>
    );
  }

  return (
    <div
      className={cn(
        "flex h-full min-h-40 w-full flex-col items-center justify-center gap-2 bg-black text-white/70",
        className,
      )}
    >
      <Play className="size-8 opacity-50" />
      <p className="text-sm">ویدیو در حال آماده‌سازی است...</p>
    </div>
  );
};

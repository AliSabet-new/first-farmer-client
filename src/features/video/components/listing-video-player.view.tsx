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
  /** Pause native playback while true, then resume when it becomes false. */
  paused?: boolean;
  muted?: boolean;
  loop?: boolean;
  controls?: boolean;
  playsInline?: boolean;
  poster?: string | null;
  onEnded?: () => void;
  /**
   * `fill` — absolute media inside a sized parent (gallery / lightbox).
   * `intrinsic` — normal-flow 16:9 media (article embeds). Avoids height collapse
   * so following text cannot paint over the controls.
   */
  layout?: "fill" | "intrinsic";
  /** Fill-layout object-fit. Defaults to `contain`. Hero covers should pass `cover`. */
  objectFit?: "contain" | "cover";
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
  paused = false,
  muted = false,
  loop = false,
  controls = true,
  playsInline = true,
  poster,
  onEnded,
  layout = "fill",
  objectFit = "contain",
}: ListingVideoPlayerProps) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const pausedRef = useRef(paused);
  pausedRef.current = paused;
  const intrinsic = layout === "intrinsic";
  const fitClass = objectFit === "cover" ? "object-cover" : "object-contain";

  const mp4Url =
    video.mp4Url && isDirectVideoPlaybackUrl(video.mp4Url) ? video.mp4Url : null;
  const hlsUrl = video.hlsUrl && isHlsPlaybackUrl(video.hlsUrl) ? video.hlsUrl : null;
  const embedUrl = resolveListingEmbedUrl(video);
  const playbackKey = `${video.publicId}|${mp4Url ?? ""}|${hlsUrl ?? ""}|${embedUrl ?? ""}`;
  const [playbackStateKey, setPlaybackStateKey] = useState(playbackKey);
  const [hlsReady, setHlsReady] = useState(false);
  const [hlsFailed, setHlsFailed] = useState(false);

  if (playbackKey !== playbackStateKey) {
    setPlaybackStateKey(playbackKey);
    setHlsReady(false);
    setHlsFailed(false);
  }

  const useNativeHls = Boolean(hlsUrl && canPlayHlsNatively());
  const useHlsJs = Boolean(hlsUrl && !useNativeHls && !hlsFailed);
  const showEmbed = Boolean(embedUrl && isEmbedPlayerUrl(embedUrl) && !mp4Url && (!hlsUrl || hlsFailed));

  useEffect(() => {
    const element = videoRef.current;
    if (!element || !useHlsJs || !hlsUrl) return;

    let hlsInstance: { destroy: () => void } | null = null;
    let cancelled = false;
    const failTimer = window.setTimeout(() => {
      if (!cancelled) setHlsFailed(true);
    }, 10_000);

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
          window.clearTimeout(failTimer);
          setHlsReady(true);
          if (autoPlay && !pausedRef.current) element.play().catch(() => {});
        });
        hls.on(Hls.Events.ERROR, (_event, data) => {
          if (!data.fatal) return;
          window.clearTimeout(failTimer);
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
      window.clearTimeout(failTimer);
      hlsInstance?.destroy();
    };
  }, [autoPlay, hlsUrl, useHlsJs]);

  useEffect(() => {
    const element = videoRef.current;
    if (!element) return;
    if (paused) {
      element.pause();
      return;
    }
    if (autoPlay) void element.play().catch(() => {});
  }, [autoPlay, paused, playbackKey, hlsReady]);

  const shellClass = intrinsic
    ? cn("relative block w-full overflow-hidden rounded-lg bg-black", className)
    : cn("relative isolate h-full w-full min-h-40 overflow-hidden bg-black", className);

  const mediaClass = intrinsic
    ? "block h-auto w-full bg-black"
    : cn("absolute inset-0 z-0 size-full", fitClass);

  const mediaStyle = intrinsic ? ({ aspectRatio: "16 / 9" } as const) : undefined;

  if (mp4Url) {
    return (
      <div className={shellClass}>
        <video
          ref={videoRef}
          src={mp4Url}
          controls={controls}
          autoPlay={autoPlay}
          muted={muted}
          loop={loop}
          playsInline={playsInline}
          preload="metadata"
          poster={poster ?? video.thumbnailUrl ?? undefined}
          onEnded={onEnded}
          className={mediaClass}
          style={mediaStyle}
        />
      </div>
    );
  }

  if (showEmbed && embedUrl) {
    return (
      <div className={shellClass} style={intrinsic ? { aspectRatio: "16 / 9" } : undefined}>
        <iframe
          src={embedUrl}
          title={video.title ?? "ویدیو"}
          allow="autoplay; fullscreen; picture-in-picture"
          allowFullScreen
          className={intrinsic ? "absolute inset-0 size-full border-0" : "absolute inset-0 z-0 size-full border-0"}
        />
      </div>
    );
  }

  if (hlsUrl && (useNativeHls || useHlsJs)) {
    const waitingForHls = useHlsJs && !hlsReady;

    return (
      <div className={shellClass} style={intrinsic ? { aspectRatio: "16 / 9" } : undefined}>
        {waitingForHls ? (
          <div className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-2 text-white/80">
            <Loader2 className="size-8 animate-spin" />
            <span className="text-xs">در حال آماده‌سازی پخش…</span>
          </div>
        ) : null}
        <video
          ref={videoRef}
          src={useNativeHls ? hlsUrl : undefined}
          controls={controls && !waitingForHls}
          autoPlay={autoPlay && !waitingForHls}
          muted={muted}
          loop={loop}
          playsInline={playsInline}
          preload="metadata"
          poster={poster ?? video.thumbnailUrl ?? undefined}
          onEnded={onEnded}
          className={cn(
            intrinsic ? cn("absolute inset-0 size-full bg-black", fitClass) : mediaClass,
            waitingForHls && "pointer-events-none opacity-0",
          )}
          style={intrinsic ? undefined : mediaStyle}
        />
      </div>
    );
  }

  if (embedUrl && isEmbedPlayerUrl(embedUrl)) {
    return (
      <div className={shellClass} style={intrinsic ? { aspectRatio: "16 / 9" } : undefined}>
        <iframe
          src={embedUrl}
          title={video.title ?? "ویدیو"}
          allow="autoplay; fullscreen; picture-in-picture"
          allowFullScreen
          className="absolute inset-0 size-full border-0"
        />
      </div>
    );
  }

  return (
    <div
      className={cn(
        intrinsic
          ? "flex aspect-video w-full flex-col items-center justify-center gap-2 rounded-lg bg-black text-white/70"
          : "flex h-full min-h-40 w-full flex-col items-center justify-center gap-2 bg-black text-white/70",
        className,
      )}
    >
      <Play className="size-8 opacity-50" />
      <p className="text-sm">ویدیو در حال آماده‌سازی است...</p>
    </div>
  );
};

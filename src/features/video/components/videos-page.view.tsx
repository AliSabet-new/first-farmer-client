"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Calendar, Clapperboard, Clock } from "lucide-react";

import { BottomNavigationPlus } from "@/components/bottom-navigation-plus";
import { Skeleton } from "@/components/ui/skeleton";
import { useVideosFeed } from "@/features/video/api/use-videos-feed.api";
import { useUserVideoUploadSetting } from "@/features/video/api/use-user-video-upload-setting.api";
import { VideoFeedCard, VideoShareMenu } from "@/features/video/components/video-feed-card.view";
import { VideoPageHeader } from "@/features/video/components/video-page-header.view";
import type { FeedVideoItem } from "@/features/video/api/video.types";
import {
  formatRelativeVideoDate,
  formatVideoDate,
  getVideoPlaybackUrl,
  getVideoThumbnail,
} from "@/features/video/utils/video-date.utils";

export const VideosPageView = () => {
  const searchParams = useSearchParams();
  const playerRef = useRef<HTMLVideoElement>(null);
  const loadMoreRef = useRef<HTMLDivElement | null>(null);

  const { items, isInitialLoading, isEmpty, canLoadMore, fetchNextPage, isFetchingNextPage } =
    useVideosFeed();
  const { enabled: uploadEnabled } = useUserVideoUploadSetting();

  const deepLinkId = searchParams.get("v");

  const [selectedVideo, setSelectedVideo] = useState<FeedVideoItem | null>(null);
  const [videoEnded, setVideoEnded] = useState(false);

  useEffect(() => {
    if (items.length === 0) return;

    if (deepLinkId) {
      const match = items.find((item) => item.publicId === deepLinkId);
      if (match) {
        setSelectedVideo(match);
        return;
      }
    }

    setSelectedVideo((prev) => prev ?? items[0]);
  }, [items, deepLinkId]);

  const handleVideoSelect = useCallback((video: FeedVideoItem) => {
    setSelectedVideo(video);
    setVideoEnded(false);

    requestAnimationFrame(() => {
      playerRef.current?.play().catch(() => {});
    });
  }, []);

  useEffect(() => {
    if (!canLoadMore || !loadMoreRef.current) return;

    const node = loadMoreRef.current;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          void fetchNextPage();
        }
      },
      { rootMargin: "240px" },
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [canLoadMore, fetchNextPage]);

  const playbackUrl = useMemo(
    () => (selectedVideo ? getVideoPlaybackUrl(selectedVideo) : ""),
    [selectedVideo],
  );

  const poster = selectedVideo ? getVideoThumbnail(selectedVideo) : null;

  return (
    <div className="min-h-screen w-full bg-black pb-20 text-white" dir="rtl">
      <div className="mx-auto w-full max-w-md overflow-x-hidden">
        <div className="sticky top-0 z-40 overflow-hidden bg-black">
          <VideoPageHeader backHref="/" />

          <div className="relative mx-auto aspect-video w-full max-w-full overflow-hidden bg-gray-950">
          {selectedVideo && playbackUrl ? (
            <video
              key={selectedVideo.publicId}
              ref={playerRef}
              src={playbackUrl}
              poster={poster ?? undefined}
              className="h-full w-full max-w-full object-contain"
              controls
              playsInline
              autoPlay
              onEnded={() => setVideoEnded(true)}
            />
          ) : isInitialLoading ? (
            <Skeleton className="h-full w-full rounded-none" />
          ) : (
            <div className="flex h-full w-full flex-col items-center justify-center gap-2 text-gray-500">
              <Clapperboard className="size-10" />
              <span className="text-sm">ویدیویی برای نمایش نیست</span>
            </div>
          )}
        </div>

        {selectedVideo ? (
          <div className="border-b border-gray-800 bg-black px-3 py-3">
            <h1 className="mb-2 line-clamp-2 text-right text-sm font-bold">
              {selectedVideo.title || "بدون عنوان"}
            </h1>
            <div className="flex items-center justify-between gap-3 text-xs text-gray-400">
              <VideoShareMenu video={selectedVideo} />
              <div className="flex min-w-0 flex-wrap items-center justify-end gap-3">
                <span className="inline-flex items-center gap-1">
                  <Calendar size={13} className="shrink-0 text-primary" />
                  {formatVideoDate(selectedVideo.createdAt)}
                </span>
                <span className="inline-flex items-center gap-1">
                  <Clock size={13} className="shrink-0 text-primary" />
                  {formatRelativeVideoDate(selectedVideo.createdAt)}
                </span>
              </div>
            </div>
          </div>
        ) : null}
      </div>

      <div className="py-1">
        {isInitialLoading ? (
          <div className="space-y-2 px-3 py-2">
            {Array.from({ length: 6 }).map((_, index) => (
              <Skeleton key={index} className="h-18 w-full rounded-md" />
            ))}
          </div>
        ) : isEmpty ? (
          <div className="px-3 py-16 text-center text-sm text-gray-500">
            هنوز ویدیویی منتشر نشده است.
            {uploadEnabled ? (
              <>
                <br />
                اولین ویدیو را از دکمه پایین بارگذاری کنید.
              </>
            ) : null}
          </div>
        ) : (
          <div className="divide-y divide-gray-800/80">
            {items.map((item) => (
              <VideoFeedCard
                key={item.publicId}
                item={item}
                isSelected={selectedVideo?.publicId === item.publicId}
                isEnded={selectedVideo?.publicId === item.publicId && videoEnded}
                onSelect={() => handleVideoSelect(item)}
              />
            ))}

            {canLoadMore ? <div ref={loadMoreRef} className="h-1" aria-hidden /> : null}

            {isFetchingNextPage ? (
              <div className="px-3 py-2">
                <Skeleton className="h-18 w-full rounded-md" />
              </div>
            ) : null}

            {!canLoadMore && items.length > 0 ? (
              <p className="py-6 text-center text-sm text-gray-500">همه ویدیوها نمایش داده شد</p>
            ) : null}
          </div>
        )}
      </div>
      </div>

      <BottomNavigationPlus type="video" dark videoIcon />
    </div>
  );
};

"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Calendar, Clapperboard, Clock } from "lucide-react";

import { BottomNavigationPlus } from "@/components/bottom-navigation-plus";
import { Skeleton } from "@/components/ui/skeleton";
import { useVideosFeed } from "@/features/video/api/use-videos-feed.api";
import { useVideoTags } from "@/features/video/api/use-video-tags.api";
import { useUserVideoUploadSetting } from "@/features/video/api/use-user-video-upload-setting.api";
import { VideoFeedCard, VideoShareMenu } from "@/features/video/components/video-feed-card.view";
import { VideoTagFilter } from "@/features/video/components/video-tag-filter.view";
import { ListingVideoPlayer } from "@/features/video/components/listing-video-player.view";
import { VideoPageHeader } from "@/features/video/components/video-page-header.view";
import type { FeedVideoItem } from "@/features/video/api/video.types";
import {
  formatRelativeVideoDate,
  formatVideoDate,
  getVideoThumbnail,
} from "@/features/video/utils/video-date.utils";
import { formatVideoTagLine } from "@/features/video/utils/video-format.utils";

const parseTagsParam = (value: string | null) => {
  if (!value?.trim()) return [];
  return [...new Set(value.split(",").map((item) => item.trim()).filter(Boolean))];
};

export const VideosPageView = () => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const loadMoreRef = useRef<HTMLDivElement | null>(null);

  const initialTags = useMemo(() => parseTagsParam(searchParams.get("tags")), [searchParams]);
  const [selectedTagSlugs, setSelectedTagSlugs] = useState<string[]>(initialTags);

  useEffect(() => {
    setSelectedTagSlugs(parseTagsParam(searchParams.get("tags")));
  }, [searchParams]);

  const { data: tagOptions = [], isLoading: tagsLoading } = useVideoTags();
  const { items, isInitialLoading, isEmpty, canLoadMore, fetchNextPage, isFetchingNextPage } = useVideosFeed({
    tags: selectedTagSlugs,
  });
  const { enabled: uploadEnabled } = useUserVideoUploadSetting();

  const deepLinkId = searchParams.get("v");

  const [selectedVideo, setSelectedVideo] = useState<FeedVideoItem | null>(null);
  const [videoEnded, setVideoEnded] = useState(false);

  const updateTagFilter = useCallback(
    (slugs: string[]) => {
      setSelectedTagSlugs(slugs);
      setSelectedVideo(null);
      setVideoEnded(false);

      const params = new URLSearchParams(searchParams.toString());
      if (slugs.length > 0) {
        params.set("tags", slugs.join(","));
      } else {
        params.delete("tags");
      }
      const query = params.toString();
      router.replace(query ? `/videos?${query}` : "/videos", { scroll: false });
    },
    [router, searchParams],
  );

  useEffect(() => {
    if (items.length === 0) {
      setSelectedVideo(null);
      return;
    }

    if (deepLinkId) {
      const match = items.find((item) => item.publicId === deepLinkId);
      if (match) {
        setSelectedVideo(match);
        return;
      }
    }

    setSelectedVideo((prev) => {
      if (prev && items.some((item) => item.publicId === prev.publicId)) return prev;
      return items[0];
    });
  }, [items, deepLinkId]);

  const handleVideoSelect = useCallback((video: FeedVideoItem) => {
    setSelectedVideo(video);
    setVideoEnded(false);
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
    () => (selectedVideo ? selectedVideo.hlsUrl || selectedVideo.mp4Url || selectedVideo.playerUrl : ""),
    [selectedVideo],
  );

  const poster = selectedVideo ? getVideoThumbnail(selectedVideo) : null;
  const selectedTagLine = selectedVideo ? formatVideoTagLine(selectedVideo.tags) : null;

  return (
    <div className="min-h-screen w-full bg-black pb-20 text-white" dir="rtl">
      <div className="mx-auto w-full max-w-md overflow-x-hidden">
        <div className="sticky top-0 z-40 overflow-hidden bg-black">
          <VideoPageHeader backHref="/" />

          <VideoTagFilter
            tags={tagOptions}
            selectedSlugs={selectedTagSlugs}
            onChange={updateTagFilter}
            loading={tagsLoading}
          />

          <div className="relative mx-auto aspect-video w-full max-w-full overflow-hidden bg-gray-950">
            {selectedVideo && playbackUrl ? (
              <ListingVideoPlayer
                key={selectedVideo.publicId}
                video={selectedVideo}
                poster={poster}
                className="h-full w-full max-w-full object-contain"
                controls
                playsInline
                autoPlay
                onEnded={() => setVideoEnded(true)}
              />
            ) : isInitialLoading ? (
              <Skeleton className="h-full w-full rounded-none bg-gray-900" />
            ) : (
              <div className="flex h-full w-full flex-col items-center justify-center gap-2 text-gray-500">
                <Clapperboard className="size-10" />
                <span className="text-sm">
                  {selectedTagSlugs.length > 0 ? "ویدیویی با این برچسب‌ها نیست" : "ویدیویی برای نمایش نیست"}
                </span>
              </div>
            )}
          </div>

          {selectedVideo ? (
            <div className="border-b border-gray-800 bg-black px-4 py-3.5">
              <h1 className="mb-1.5 line-clamp-2 text-right text-base font-bold leading-7 text-white">
                {selectedVideo.title || "بدون عنوان"}
              </h1>

              {selectedTagLine ? (
                <p className="mb-2 text-right text-xs text-emerald-500/90">{selectedTagLine}</p>
              ) : null}

              {selectedVideo.description?.trim() ? (
                <p className="mb-3 whitespace-pre-wrap text-right text-xs leading-6 text-gray-400">
                  {selectedVideo.description}
                </p>
              ) : null}

              <div className="flex items-center justify-between gap-3 text-xs text-gray-500">
                <VideoShareMenu video={selectedVideo} />
                <div className="flex min-w-0 flex-wrap items-center justify-end gap-3">
                  <span className="inline-flex items-center gap-1">
                    <Calendar size={13} className="shrink-0 text-emerald-600" />
                    {formatVideoDate(selectedVideo.createdAt)}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Clock size={13} className="shrink-0 text-emerald-600" />
                    {formatRelativeVideoDate(selectedVideo.createdAt)}
                  </span>
                </div>
              </div>
            </div>
          ) : null}
        </div>

        <div className="py-1">
          {isInitialLoading ? (
            <div className="space-y-1 px-1 py-2">
              {Array.from({ length: 5 }).map((_, index) => (
                <Skeleton key={index} className="mx-2 h-24 w-[calc(100%-1rem)] rounded-xl bg-gray-900" />
              ))}
            </div>
          ) : isEmpty ? (
            <div className="px-3 py-16 text-center text-sm text-gray-500">
              {selectedTagSlugs.length > 0 ? (
                <>ویدیویی با برچسب‌های انتخاب‌شده پیدا نشد.</>
              ) : (
                <>
                  هنوز ویدیویی منتشر نشده است.
                  {uploadEnabled ? (
                    <>
                      <br />
                      اولین ویدیو را از دکمه پایین بارگذاری کنید.
                    </>
                  ) : null}
                </>
              )}
            </div>
          ) : (
            <div className="divide-y divide-gray-800/60">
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
                  <Skeleton className="h-24 w-full rounded-xl bg-gray-900" />
                </div>
              ) : null}

              {!canLoadMore && items.length > 0 ? (
                <p className="py-6 text-center text-sm text-gray-600">همه ویدیوها نمایش داده شد</p>
              ) : null}
            </div>
          )}
        </div>
      </div>

      <BottomNavigationPlus type="video" dark videoIcon />
    </div>
  );
};

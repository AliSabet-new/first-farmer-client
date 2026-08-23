"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { parseAsString, useQueryState } from "nuqs";
import { Calendar, Clapperboard, Clock, ListVideo } from "lucide-react";

import { BottomNavigationPlus } from "@/components/bottom-navigation-plus";
import { Skeleton } from "@/components/ui/skeleton";
import { useVideosFeed } from "@/features/video/api/use-videos-feed.api";
import { useVideoTags } from "@/features/video/api/use-video-tags.api";
import { useUserVideoUploadSetting } from "@/features/video/api/use-user-video-upload-setting.api";
import { VideoFeedCard, VideoShareMenu } from "@/features/video/components/video-feed-card.view";
import { VideoTagFilter } from "@/features/video/components/video-tag-filter.view";
import { ListingVideoPlayer } from "@/features/video/components/listing-video-player.view";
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

const serializeTagsParam = (slugs: string[]) =>
  slugs.length > 0 ? slugs.join(",") : null;

export const VideosPageView = () => {
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const loadMoreRef = useRef<HTMLDivElement | null>(null);

  const [tagsParam, setTagsParam] = useQueryState("tags", parseAsString);
  const [deepLinkId, setDeepLinkId] = useQueryState("v", parseAsString);

  const selectedTagSlugs = useMemo(() => parseTagsParam(tagsParam), [tagsParam]);
  const tagsKey = selectedTagSlugs.join(",");

  const { data: tagOptions = [], isLoading: tagsLoading } = useVideoTags();
  const { items, isInitialLoading, isEmpty, canLoadMore, fetchNextPage, isFetchingNextPage } =
    useVideosFeed({
      tags: selectedTagSlugs,
    });
  const { enabled: uploadEnabled } = useUserVideoUploadSetting();

  const [pickedPublicId, setPickedPublicId] = useState<string | null>(null);
  const [videoEnded, setVideoEnded] = useState(false);
  const [prevTagsKey, setPrevTagsKey] = useState(tagsKey);
  if (tagsKey !== prevTagsKey) {
    setPrevTagsKey(tagsKey);
    setPickedPublicId(null);
    setVideoEnded(false);
  }

  const selectedVideo = useMemo(() => {
    if (items.length === 0) return null;
    if (pickedPublicId) {
      const picked = items.find((item) => item.publicId === pickedPublicId);
      if (picked) return picked;
    }
    if (deepLinkId) {
      const deepLinked = items.find((item) => item.publicId === deepLinkId);
      if (deepLinked) return deepLinked;
    }
    return items[0] ?? null;
  }, [items, deepLinkId, pickedPublicId]);

  const updateTagFilter = useCallback(
    (slugs: string[]) => {
      setPickedPublicId(null);
      setVideoEnded(false);
      void setTagsParam(serializeTagsParam(slugs), { history: "replace" });
    },
    [setTagsParam],
  );

  const handleVideoSelect = useCallback(
    (video: FeedVideoItem) => {
      setPickedPublicId(video.publicId);
      setVideoEnded(false);
      void setDeepLinkId(video.publicId, { history: "replace" });
    },
    [setDeepLinkId],
  );

  useEffect(() => {
    if (!canLoadMore || !loadMoreRef.current) return;

    const node = loadMoreRef.current;
    const root = scrollRef.current;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          void fetchNextPage();
        }
      },
      { root, rootMargin: "240px" },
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
    <div
      ref={scrollRef}
      className="h-dvh w-full overflow-y-auto overscroll-contain bg-black pb-20 text-white scrollbar-none"
      dir="rtl"
    >
      <div className="mx-auto w-full max-w-md">
        <div className="sticky top-0 z-30 bg-black shadow-[0_12px_32px_rgba(0,0,0,0.65)]">
          <VideoTagFilter
            tags={tagOptions}
            selectedSlugs={selectedTagSlugs}
            onChange={updateTagFilter}
            loading={tagsLoading}
          />

          <div className="relative mx-auto aspect-video w-full overflow-hidden bg-zinc-950 ring-1 ring-inset ring-white/5">
            {selectedVideo && playbackUrl ? (
              <ListingVideoPlayer
                key={selectedVideo.publicId}
                video={selectedVideo}
                poster={poster}
                className="h-full w-full object-contain"
                controls
                playsInline
                autoPlay
                onEnded={() => setVideoEnded(true)}
              />
            ) : isInitialLoading ? (
              <Skeleton className="h-full w-full rounded-none bg-zinc-900" />
            ) : (
              <div className="flex h-full w-full flex-col items-center justify-center gap-2 text-zinc-500">
                <Clapperboard className="size-10" />
                <span className="text-sm">
                  {selectedTagSlugs.length > 0
                    ? "ویدیویی با این برچسب‌ها نیست"
                    : "ویدیویی برای نمایش نیست"}
                </span>
              </div>
            )}
          </div>

          {selectedVideo ? (
            <div className="border-b border-white/5 bg-gradient-to-b from-black to-zinc-950 px-4 py-3">
              <h1 className="line-clamp-2 text-right text-[15px] font-bold leading-6 text-white">
                {selectedVideo.title || "بدون عنوان"}
              </h1>

              {selectedTagLine ? (
                <p className="mt-1.5 line-clamp-1 text-right text-[11px] font-medium text-emerald-500/90">
                  {selectedTagLine}
                </p>
              ) : null}

              {selectedVideo.description?.trim() ? (
                <p className="mt-2 line-clamp-2 text-right text-[11px] leading-5 text-zinc-400">
                  {selectedVideo.description}
                </p>
              ) : null}

              <div className="mt-3 flex items-center justify-between gap-3 border-t border-white/5 pt-2.5 text-[11px] text-zinc-500">
                <VideoShareMenu video={selectedVideo} />
                <div className="flex min-w-0 flex-wrap items-center justify-end gap-3">
                  <span className="inline-flex items-center gap-1">
                    <Calendar size={12} className="shrink-0 text-emerald-600" />
                    {formatVideoDate(selectedVideo.createdAt)}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Clock size={12} className="shrink-0 text-emerald-600" />
                    {formatRelativeVideoDate(selectedVideo.createdAt)}
                  </span>
                </div>
              </div>
            </div>
          ) : null}

          <div
            className="pointer-events-none h-3 bg-gradient-to-b from-black/80 to-transparent"
            aria-hidden
          />
        </div>

        <section className="relative rounded-t-[1.25rem] bg-zinc-950/90 px-1 pb-6 pt-1 ring-1 ring-inset ring-white/5">
          <div className="mb-1 flex items-center justify-between px-3 py-3">
            <div className="flex items-center gap-2 text-zinc-400">
              <ListVideo size={14} className="text-emerald-600" />
              <h2 className="text-xs font-semibold">لیست ویدیوها</h2>
            </div>
            {!isInitialLoading && items.length > 0 ? (
              <span className="text-[10px] text-zinc-600">
                {items.length.toLocaleString("fa-IR")} ویدیو
              </span>
            ) : null}
          </div>

          {isInitialLoading ? (
            <div className="space-y-1 px-1 pb-2">
              {Array.from({ length: 5 }).map((_, index) => (
                <Skeleton key={index} className="mx-2 h-24 w-[calc(100%-1rem)] rounded-xl bg-zinc-900" />
              ))}
            </div>
          ) : isEmpty ? (
            <div className="px-3 py-16 text-center text-sm text-zinc-500">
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
            <div className="divide-y divide-white/5">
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
                  <Skeleton className="h-24 w-full rounded-xl bg-zinc-900" />
                </div>
              ) : null}

              {!canLoadMore && items.length > 0 ? (
                <p className="py-6 text-center text-sm text-zinc-600">همه ویدیوها نمایش داده شد</p>
              ) : null}
            </div>
          )}
        </section>
      </div>

      <BottomNavigationPlus type="video" dark videoIcon />
    </div>
  );
};

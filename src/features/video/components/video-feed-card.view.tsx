"use client";

import Image from "next/image";
import { Calendar, Clock, Play, Share2 } from "lucide-react";
import { toast } from "sonner";

import { cn } from "@/lib/utils";

import type { FeedVideoItem } from "@/features/video/api/video.types";
import {
  formatRelativeVideoDate,
  formatVideoDate,
  getVideoThumbnail,
} from "@/features/video/utils/video-date.utils";

type VideoFeedCardProps = {
  item: FeedVideoItem;
  isSelected: boolean;
  isEnded: boolean;
  onSelect: () => void;
};

export const VideoShareMenu = ({ video }: { video: FeedVideoItem }) => {
  const handleShare = async () => {
    const url = `${window.location.origin}/videos?v=${video.publicId}`;
    const title = video.title || "ویدیو";

    try {
      if (navigator.share) {
        await navigator.share({ title, url });
        return;
      }

      await navigator.clipboard.writeText(url);
      toast.success("لینک کپی شد");
    } catch {
      // User dismissed the native share sheet.
    }
  };

  return (
    <button
      type="button"
      onClick={() => void handleShare()}
      className="flex items-center gap-1 text-gray-400 transition hover:text-white"
      aria-label="اشتراک‌گذاری"
    >
      <Share2 size={18} />
    </button>
  );
};

export const VideoFeedCard = ({ item, isSelected, isEnded, onSelect }: VideoFeedCardProps) => {
  const thumbnail = getVideoThumbnail(item);

  return (
    <button
      type="button"
      onClick={onSelect}
      className={cn(
        "flex w-full min-w-0 items-stretch gap-2.5 px-3 py-2.5 text-right transition-colors",
        isSelected
          ? "bg-gray-800/90 ring-1 ring-inset ring-primary/60"
          : "bg-transparent hover:bg-gray-900/80 active:bg-gray-800/60",
      )}
    >
      <div className="flex min-w-0 flex-1 flex-col justify-between gap-2">
        <h3 className="line-clamp-2 text-[13px] font-bold leading-5 text-white">
          {item.title || "بدون عنوان"}
        </h3>

        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[10px] text-gray-400">
          <span className="inline-flex items-center gap-1">
            <Clock size={11} className="shrink-0 text-primary" />
            {formatRelativeVideoDate(item.createdAt)}
          </span>
          <span className="inline-flex items-center gap-1">
            <Calendar size={11} className="shrink-0 text-primary" />
            {formatVideoDate(item.createdAt)}
          </span>
        </div>

        {isSelected ? (
          <span className="text-[10px] font-medium text-primary">
            {isEnded ? "پخش مجدد" : "در حال پخش"}
          </span>
        ) : null}
      </div>

      <div className="relative h-18 w-26 shrink-0 overflow-hidden rounded-md bg-gray-800">
        {thumbnail ? (
          <Image
            src={thumbnail}
            alt=""
            fill
            sizes="104px"
            className="object-cover"
            unoptimized
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center text-gray-500">
            <Play size={18} />
          </div>
        )}

        <div className="pointer-events-none absolute inset-0 flex items-center justify-center bg-black/25">
          <span className="flex size-7 items-center justify-center rounded-full bg-black/55">
            <Play size={14} fill="white" className="ml-0.5 text-white" />
          </span>
        </div>
      </div>
    </button>
  );
};

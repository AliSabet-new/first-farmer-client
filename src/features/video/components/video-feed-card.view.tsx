"use client";

import { Image } from "@/components/app-image";
import { Play, Share2 } from "lucide-react";
import { toast } from "sonner";

import { cn } from "@/lib/utils";

import type { FeedVideoItem } from "@/features/video/api/video.types";
import { formatRelativeVideoDate, getVideoThumbnail } from "@/features/video/utils/video-date.utils";
import { formatVideoDuration, formatVideoTagLine } from "@/features/video/utils/video-format.utils";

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
      className="flex size-8 items-center justify-center rounded-full text-gray-500 transition hover:bg-gray-800 hover:text-white"
      aria-label="اشتراک‌گذاری"
    >
      <Share2 size={16} />
    </button>
  );
};

export const VideoFeedCard = ({ item, isSelected, isEnded, onSelect }: VideoFeedCardProps) => {
  const thumbnail = getVideoThumbnail(item);
  const duration = formatVideoDuration(item.durationSec);
  const tagLine = formatVideoTagLine(item.tags);

  return (
    <button
      type="button"
      onClick={onSelect}
      className={cn(
        "group relative flex w-full gap-3 px-3 py-3 text-right transition-all",
        isSelected
          ? "bg-gradient-to-l from-emerald-950/40 to-gray-900/60"
          : "hover:bg-gray-900/70 active:bg-gray-900",
      )}
    >
      {isSelected ? (
        <span className="absolute inset-y-3 right-0 w-1 rounded-l-full bg-emerald-500" aria-hidden />
      ) : null}

      <div className="relative aspect-[16/10] w-36 shrink-0 overflow-hidden rounded-xl bg-gray-800 shadow-lg ring-1 ring-white/5">
        {thumbnail ? (
          <Image
            src={thumbnail}
            alt=""
            fill
            sizes="144px"
            className={cn("object-cover transition-transform duration-300", isSelected && "scale-[1.02]")}
            unoptimized
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-gray-800 text-gray-600">
            <Play size={22} />
          </div>
        )}

        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent" />

        {duration ? (
          <span className="absolute bottom-1.5 left-1.5 rounded-md bg-black/75 px-1.5 py-0.5 text-[10px] font-medium text-white backdrop-blur-sm">
            {duration}
          </span>
        ) : null}

        <div className="pointer-events-none absolute inset-0 flex items-center justify-center opacity-0 transition-opacity group-hover:opacity-100">
          <span className="flex size-9 items-center justify-center rounded-full bg-black/55 ring-1 ring-white/20">
            <Play size={16} fill="white" className="ml-0.5 text-white" />
          </span>
        </div>
      </div>

      <div className="flex min-w-0 flex-1 flex-col justify-between py-0.5">
        <div className="space-y-1.5">
          <h3
            className={cn(
              "line-clamp-2 text-[13px] font-bold leading-5",
              isSelected ? "text-white" : "text-gray-100",
            )}
          >
            {item.title || "بدون عنوان"}
          </h3>

          {item.description?.trim() ? (
            <p className="line-clamp-2 text-[11px] leading-5 text-gray-500">{item.description}</p>
          ) : null}

          {tagLine ? (
            <p className="line-clamp-1 text-[10px] text-emerald-600/90">{tagLine}</p>
          ) : null}
        </div>

        <div className="mt-2 flex items-center justify-between gap-2">
          <span className="text-[10px] text-gray-500">{formatRelativeVideoDate(item.createdAt)}</span>
          {isSelected ? (
            <span className="text-[10px] font-semibold text-emerald-400">
              {isEnded ? "پخش مجدد" : "در حال پخش"}
            </span>
          ) : null}
        </div>
      </div>
    </button>
  );
};

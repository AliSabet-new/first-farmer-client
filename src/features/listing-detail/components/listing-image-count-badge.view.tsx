import { Images, PlayCircle } from "lucide-react";

import { cn } from "@/lib/utils";

type ListingImageCountBadgeProps = {
  count: number;
  /** When true, shows video count next to the photo count (code.html card style). */
  hasVideo?: boolean;
  videoCount?: number;
  className?: string;
};

export const ListingImageCountBadge = ({
  count,
  hasVideo = false,
  videoCount = 1,
  className,
}: ListingImageCountBadgeProps) => {
  const showPhotos = count > 0;
  const showVideo = hasVideo && videoCount > 0;
  if (!showPhotos && !showVideo) return null;

  return (
    <div
      className={cn(
        "absolute bottom-2 left-2 z-10 flex items-center gap-1 rounded bg-black/40 px-1.5 py-0.5 text-[8px] text-white",
        className,
      )}
    >
      {showPhotos ? (
        <div
          className={cn(
            "flex items-center gap-0.5",
            showVideo && "ml-1 border-l border-white/20 pl-1",
          )}
        >
          <span className="text-[8px]">{count.toLocaleString("fa-IR")}</span>
          <Images size={10} strokeWidth={2} className="shrink-0" />
        </div>
      ) : null}
      {showVideo ? (
        <>
          <span>{videoCount.toLocaleString("fa-IR")}</span>
          <PlayCircle size={10} strokeWidth={2} className="shrink-0" />
        </>
      ) : null}
    </div>
  );
};

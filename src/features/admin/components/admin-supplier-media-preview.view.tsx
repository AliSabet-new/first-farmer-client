"use client";

import { useState } from "react";
import { Image } from "@/components/app-image";
import { Clapperboard } from "lucide-react";

import { asStringList } from "@/lib/as-string-list";
import { resolveStorageUrl } from "@/features/profile/profile.utils";
import type { ListingVideo } from "@/features/video/api/video.types";
import { ListingVideoPlayer } from "@/features/video/components/listing-video-player.view";
import { hasLinkedListingVideo } from "@/features/video/utils/listing-video.utils";
import { cn } from "@/lib/utils";

type AdminSupplierMediaPreviewProps = {
  logoPath?: string | null;
  coverPath?: string | null;
  galleryPaths?: string[] | string | null;
  gallery?: Array<{ path: string; url: string }> | null;
  video?:
    | (Omit<Partial<ListingVideo>, "status"> & {
        publicId: string;
        status?: string;
      })
    | null;
  title?: string | null;
  /** When false, cover is ignored (service applications). Default true. */
  showCover?: boolean;
  className?: string;
};

export const AdminSupplierMediaPreview = ({
  logoPath,
  coverPath,
  galleryPaths,
  gallery,
  video,
  title = null,
  showCover = true,
  className,
}: AdminSupplierMediaPreviewProps) => {
  const logoUrl = resolveStorageUrl(logoPath);
  const coverUrl = showCover ? resolveStorageUrl(coverPath) : null;
  const galleryUrls = (
    gallery?.map((item) => item.url || item.path) ?? asStringList(galleryPaths)
  )
    .map((path) => resolveStorageUrl(path))
    .filter((url): url is string => Boolean(url));
  const imageUrls = [...new Set([...(coverUrl ? [coverUrl] : []), ...galleryUrls])];
  const [selectedUrl, setSelectedUrl] = useState<string | null>(null);
  const activeUrl =
    selectedUrl && imageUrls.includes(selectedUrl) ? selectedUrl : (imageUrls[0] ?? null);
  const listingVideo = video?.publicId
    ? ({
        publicId: video.publicId,
        title: video.title ?? null,
        status: (video.status as ListingVideo["status"]) ?? "ready",
        playerUrl: video.playerUrl ?? null,
        hlsUrl: video.hlsUrl ?? null,
        mp4Url: video.mp4Url ?? null,
        thumbnailUrl: video.thumbnailUrl ?? null,
        durationSec: video.durationSec ?? null,
      } satisfies ListingVideo)
    : null;
  const hasVideo = listingVideo ? hasLinkedListingVideo(listingVideo) : false;
  const hasAny = Boolean(logoUrl || imageUrls.length || hasVideo);

  if (!hasAny) {
    return (
      <div
        className={cn(
          "rounded-xl border border-dashed border-border/80 bg-muted/20 px-4 py-8 text-center text-[12px] text-muted-foreground",
          className,
        )}
      >
        {showCover
          ? "لوگو، تصویر یا ویدیویی ثبت نشده است."
          : "لوگو، گالری یا ویدیویی ثبت نشده است."}
      </div>
    );
  }

  return (
    <div className={cn("space-y-4", className)}>
      {title ? <p className="text-[13px] font-semibold">{title}</p> : null}

      {logoUrl ? (
        <div className="space-y-1.5">
          <p className="text-[11px] font-medium text-muted-foreground">تصویر پروفایل</p>
          <a
            href={logoUrl}
            target="_blank"
            rel="noreferrer"
            className="relative block aspect-square w-full max-w-[8rem] overflow-hidden rounded-2xl border border-border/80 bg-muted/30"
          >
            <Image src={logoUrl} alt="لوگو" fill unoptimized className="object-contain" />
          </a>
        </div>
      ) : null}

      {activeUrl ? (
        <div className="space-y-2">
          <p className="text-[11px] font-medium text-muted-foreground">
            تصاویر ({imageUrls.length.toLocaleString("fa-IR")})
          </p>
          <a
            href={activeUrl}
            target="_blank"
            rel="noreferrer"
            className="relative flex h-72 w-full items-center justify-center overflow-hidden rounded-2xl border border-border/80 bg-muted/30 sm:h-96"
          >
            <Image src={activeUrl} alt="" fill unoptimized className="object-contain" />
          </a>
          {imageUrls.length > 1 ? (
            <div className="grid grid-cols-4 gap-2 sm:grid-cols-6">
              {imageUrls.map((url) => {
                const selected = url === activeUrl;
                return (
                  <button
                    key={url}
                    type="button"
                    onClick={() => setSelectedUrl(url)}
                    className={cn(
                      "relative aspect-square overflow-hidden rounded-xl border bg-muted/30",
                      selected ? "border-emerald-600 ring-2 ring-emerald-600/30" : "border-border/80",
                    )}
                  >
                    <Image src={url} alt="" fill unoptimized className="object-contain" />
                  </button>
                );
              })}
            </div>
          ) : null}
        </div>
      ) : null}

      {hasVideo && listingVideo ? (
        <div className="space-y-1.5">
          <p className="flex items-center gap-1.5 text-[11px] font-medium text-muted-foreground">
            <Clapperboard className="size-3.5" />
            ویدیوی معرفی
          </p>
          <ListingVideoPlayer
            video={listingVideo}
            layout="intrinsic"
            objectFit="contain"
            className="overflow-hidden rounded-2xl border border-border/80"
          />
        </div>
      ) : null}
    </div>
  );
};

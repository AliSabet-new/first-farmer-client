"use client";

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
  const hasAny = Boolean(logoUrl || coverUrl || galleryUrls.length || hasVideo);

  if (!hasAny) {
    return (
      <div
        className={cn(
          "rounded-xl border border-dashed border-border/80 bg-muted/20 px-4 py-8 text-center text-[12px] text-muted-foreground",
          className,
        )}
      >
        {showCover
          ? "لوگو، کاور، گالری یا ویدیویی ثبت نشده است."
          : "لوگو، گالری یا ویدیویی ثبت نشده است."}
      </div>
    );
  }

  return (
    <div className={cn("space-y-4", className)}>
      {title ? <p className="text-[13px] font-semibold">{title}</p> : null}

      {(logoUrl || coverUrl || hasVideo) && (
        <div
          className={cn(
            "grid gap-3",
            logoUrl && (coverUrl || hasVideo)
              ? "sm:grid-cols-[8rem_minmax(0,1fr)]"
              : "grid-cols-1",
          )}
        >
          {logoUrl ? (
            <div className="space-y-1.5">
              <p className="text-[11px] font-medium text-muted-foreground">
                تصویر پروفایل
              </p>
              <div className="relative mx-auto aspect-square w-full max-w-[8rem] overflow-hidden rounded-2xl border border-border/80 bg-muted/30 sm:mx-0">
                <Image
                  src={logoUrl}
                  alt="لوگو"
                  fill
                  unoptimized
                  className="object-cover"
                />
              </div>
            </div>
          ) : null}

          {coverUrl ? (
            <div className="space-y-1.5">
              <p className="text-[11px] font-medium text-muted-foreground">کاور</p>
              <div className="relative aspect-[2.4/1] overflow-hidden rounded-2xl border border-border/80 bg-muted/30">
                <Image
                  src={coverUrl}
                  alt="کاور"
                  fill
                  unoptimized
                  className="object-cover"
                />
              </div>
            </div>
          ) : hasVideo && listingVideo ? (
            <div className="space-y-1.5">
              <p className="flex items-center gap-1.5 text-[11px] font-medium text-muted-foreground">
                <Clapperboard className="size-3.5" />
                ویدیوی معرفی
              </p>
              <ListingVideoPlayer
                video={listingVideo}
                layout="intrinsic"
                className="overflow-hidden rounded-2xl border border-border/80"
              />
            </div>
          ) : null}
        </div>
      )}

      {galleryUrls.length > 0 ? (
        <div className="space-y-2">
          <p className="text-[11px] font-medium text-muted-foreground">
            گالری ({galleryUrls.length.toLocaleString("fa-IR")})
          </p>
          <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
            {galleryUrls.map((url) => (
              <a
                key={url}
                href={url}
                target="_blank"
                rel="noreferrer"
                className="relative aspect-square overflow-hidden rounded-xl border border-border/80 bg-muted/30 transition hover:opacity-90"
              >
                <Image src={url} alt="" fill unoptimized className="object-cover" />
              </a>
            ))}
          </div>
        </div>
      ) : null}

      {/* Video below when cover is also shown */}
      {hasVideo && listingVideo && coverUrl ? (
        <div className="space-y-1.5">
          <p className="flex items-center gap-1.5 text-[11px] font-medium text-muted-foreground">
            <Clapperboard className="size-3.5" />
            ویدیوی معرفی
          </p>
          <ListingVideoPlayer
            video={listingVideo}
            layout="intrinsic"
            className="overflow-hidden rounded-2xl border border-border/80"
          />
        </div>
      ) : null}
    </div>
  );
};

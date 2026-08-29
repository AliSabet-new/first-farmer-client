"use client";

import { Image } from "@/components/app-image";
import { Clapperboard } from "lucide-react";

import { asStringList } from "@/lib/as-string-list";
import { resolveStorageUrl } from "@/features/profile/profile.utils";
import type { ListingVideo } from "@/features/video/api/video.types";
import { ListingVideoPlayer } from "@/features/video/components/listing-video-player.view";
import { hasLinkedListingVideo } from "@/features/video/utils/listing-video.utils";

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
  title?: string;
};

export const AdminSupplierMediaPreview = ({
  logoPath,
  coverPath,
  galleryPaths,
  gallery,
  video,
  title = "رسانه پروفایل",
}: AdminSupplierMediaPreviewProps) => {
  const logoUrl = resolveStorageUrl(logoPath);
  const coverUrl = resolveStorageUrl(coverPath);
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
      <div className="rounded-xl border border-dashed p-4 text-center text-xs text-muted-foreground">
        لوگو، کاور، گالری یا ویدیویی ثبت نشده است.
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <p className="font-medium">{title}</p>
      {(logoUrl || coverUrl) && (
        <div className="grid grid-cols-2 gap-2">
          {logoUrl ? (
            <div className="space-y-1">
              <p className="text-[11px] text-muted-foreground">لوگو</p>
              <div className="relative aspect-square overflow-hidden rounded-xl border bg-muted/30">
                <Image src={logoUrl} alt="لوگو" fill unoptimized className="object-cover" />
              </div>
            </div>
          ) : null}
          {coverUrl ? (
            <div className="space-y-1">
              <p className="text-[11px] text-muted-foreground">کاور</p>
              <div className="relative aspect-video overflow-hidden rounded-xl border bg-muted/30">
                <Image src={coverUrl} alt="کاور" fill unoptimized className="object-cover" />
              </div>
            </div>
          ) : null}
        </div>
      )}
      {galleryUrls.length > 0 ? (
        <div className="space-y-2">
          <p className="text-[11px] text-muted-foreground">
            گالری ({galleryUrls.length.toLocaleString("fa-IR")})
          </p>
          <div className="grid grid-cols-3 gap-2">
            {galleryUrls.map((url) => (
              <a
                key={url}
                href={url}
                target="_blank"
                rel="noreferrer"
                className="relative aspect-square overflow-hidden rounded-lg border bg-muted/30"
              >
                <Image src={url} alt="" fill unoptimized className="object-cover" />
              </a>
            ))}
          </div>
        </div>
      ) : null}
      {hasVideo && listingVideo ? (
        <div className="space-y-2">
          <p className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
            <Clapperboard className="size-3.5" />
            ویدیوی معرفی
          </p>
          <ListingVideoPlayer
            video={listingVideo}
            layout="intrinsic"
            className="overflow-hidden rounded-xl border"
          />
        </div>
      ) : null}
    </div>
  );
};

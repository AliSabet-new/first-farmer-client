"use client";

import { Image } from "@/components/app-image";

import { resolveStorageUrl } from "@/features/profile/profile.utils";
import { VIDEO_STATUS_LABELS, labelOf } from "@/features/admin/utils/admin-labels.utils";

type MediaItem = {
  id?: number;
  filePath?: string;
  mediaKind?: string;
};

type VideoItem = {
  publicId?: string;
  title?: string | null;
  status?: string;
  playbackUrl?: string | null;
  thumbnailUrl?: string | null;
  hlsUrl?: string | null;
};

type AdminListingMediaProps = {
  media?: MediaItem[] | null;
  video?: VideoItem | null;
};

export const AdminListingMedia = ({ media = [], video }: AdminListingMediaProps) => {
  const images = (media ?? []).filter((item) => item.mediaKind === "IMAGE" || !item.mediaKind);
  const videoMedia = (media ?? []).filter((item) => item.mediaKind === "VIDEO");

  return (
    <div className="space-y-4">
      {images.length > 0 ? (
        <div className="space-y-2">
          <h3 className="text-sm font-medium">تصاویر ({images.length.toLocaleString("fa-IR")})</h3>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
            {images.map((item) => {
              const src = resolveStorageUrl(item.filePath);
              if (!src) return null;
              return (
                <a
                  key={item.id ?? item.filePath}
                  href={src}
                  target="_blank"
                  rel="noreferrer"
                  className="relative aspect-square overflow-hidden rounded-lg border bg-muted"
                >
                  <Image src={src} alt="" fill className="object-cover" unoptimized />
                </a>
              );
            })}
          </div>
        </div>
      ) : null}

      {video || videoMedia.length > 0 ? (
        <div className="space-y-2">
          <h3 className="text-sm font-medium">ویدیو</h3>
          {video?.playbackUrl || video?.hlsUrl ? (
            <video
              controls
              className="w-full rounded-lg border bg-black"
              poster={resolveStorageUrl(video.thumbnailUrl) ?? undefined}
              src={video.playbackUrl ?? video.hlsUrl ?? undefined}
            />
          ) : null}
          <div className="rounded-lg border bg-muted/30 p-3 text-sm">
            <p>وضعیت: {labelOf(VIDEO_STATUS_LABELS, video?.status)}</p>
            {video?.publicId ? (
              <p className="font-mono text-xs" dir="ltr">
                {video.publicId}
              </p>
            ) : null}
          </div>
          {videoMedia.map((item) => {
            const src = resolveStorageUrl(item.filePath);
            if (!src) return null;
            return <video key={item.id ?? item.filePath} controls className="w-full rounded-lg border" src={src} />;
          })}
        </div>
      ) : null}

      {!images.length && !video && !videoMedia.length ? (
        <p className="text-sm text-muted-foreground">رسانه‌ای ثبت نشده است.</p>
      ) : null}
    </div>
  );
};

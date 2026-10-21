"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { Image } from "@/components/app-image";
import { Package, Play } from "lucide-react";
import { PhotoSlider } from "react-photo-view";
import { Swiper, SwiperSlide } from "swiper/react";
import type { Swiper as SwiperType } from "swiper";

import type { SupplierListingDetail } from "@/features/supplier-listings/types";
import { resolveStorageUrl } from "@/features/profile/profile.utils";
import { ListingVideoPlayer } from "@/features/video/components/listing-video-player.view";
import {
  resolveListingEmbedUrl,
  resolveListingStreamUrl,
  toListingVideo,
} from "@/features/video/utils/listing-video.utils";
import { MOBILE_FIXED_HEADER_PT } from "@/components/mobile-fixed-page-header.view";
import { useGalleryUrlSync } from "@/hooks/use-gallery-url-sync";
import { cn } from "@/lib/utils";

import "swiper/css";
import "react-photo-view/dist/react-photo-view.css";

/** Match owner-product / classified detail gallery height. */
const GALLERY_HEIGHT = "h-[322px]";

/** Clear the fixed mobile header (incl. safe-area) — same offset products use as mt-14. */
const GALLERY_TOP_CLEARANCE = MOBILE_FIXED_HEADER_PT.replace(/^pt-/, "mt-");

type SupplierListingGalleryProps = {
  listing: SupplierListingDetail;
};

export const SupplierListingGallery = ({ listing }: SupplierListingGalleryProps) => {
  const [activeIndex, setActiveIndex] = useState(0);
  const [swiperRef, setSwiperRef] = useState<SwiperType | null>(null);
  const [videoPlaying, setVideoPlaying] = useState(false);

  const imageUrls = useMemo(() => {
    const fromImages = (listing.images ?? [])
      .map((item) => resolveStorageUrl(item.url) ?? item.url)
      .filter((url): url is string => Boolean(url));
    if (fromImages.length > 0) return fromImages;

    const cover = resolveStorageUrl(listing.coverImage) ?? listing.coverImage;
    return cover ? [cover] : [];
  }, [listing.coverImage, listing.images]);

  const listingVideo = useMemo(() => {
    const video = listing.video;
    if (!video) return null;

    const publicId = video.publicId?.trim() || `listing-${listing.id}-video`;
    const candidate = toListingVideo({
      publicId,
      title: video.title ?? null,
      status: video.status ?? "ready",
      playerUrl: video.playerUrl ?? null,
      hlsUrl: video.hlsUrl ?? null,
      mp4Url: video.mp4Url ?? null,
      thumbnailUrl: video.thumbnailUrl ?? null,
    });

    if (!resolveListingStreamUrl(candidate) && !resolveListingEmbedUrl(candidate)) {
      const legacyUrl = video.url ?? video.path ?? null;
      const resolvedLegacy = legacyUrl ? resolveStorageUrl(legacyUrl) ?? legacyUrl : null;
      if (resolvedLegacy) {
        if (/\.m3u8(\?|$)/i.test(resolvedLegacy)) {
          candidate.hlsUrl = resolvedLegacy;
        } else if (/\.(mp4|webm|ogg|mov)(\?|$)/i.test(resolvedLegacy)) {
          candidate.mp4Url = resolvedLegacy;
        } else {
          candidate.playerUrl = resolvedLegacy;
        }
      }
    }

    if (!resolveListingStreamUrl(candidate) && !resolveListingEmbedUrl(candidate)) {
      return null;
    }

    return candidate;
  }, [listing.id, listing.video]);

  const sliderImages = useMemo(
    () => imageUrls.map((src, index) => ({ src, key: index })),
    [imageUrls],
  );

  const hasVideo = Boolean(listingVideo);
  const hasPhotos = imageUrls.length > 0;
  const slideCount = imageUrls.length + (hasVideo ? 1 : 0);
  const videoCover = listingVideo?.thumbnailUrl ?? imageUrls[0] ?? null;

  const { visiblePhotoIndex, openPhoto, onPhotoIndexChange, closePhoto } = useGalleryUrlSync({
    photoCount: imageUrls.length,
  });

  const syncSwiperToPhotoIndex = useCallback(
    (photoIndex: number) => {
      const swiperIndex = hasVideo ? photoIndex + 1 : photoIndex;
      swiperRef?.slideTo(swiperIndex);
    },
    [hasVideo, swiperRef],
  );

  const stopVideoPlayback = useCallback(() => {
    setVideoPlaying(false);
  }, []);

  const startVideoPlayback = useCallback(() => {
    if (!hasVideo) return;
    swiperRef?.slideTo(0);
    setVideoPlaying(true);
  }, [hasVideo, swiperRef]);

  useEffect(() => {
    if (visiblePhotoIndex >= 0) {
      syncSwiperToPhotoIndex(visiblePhotoIndex);
    }
  }, [visiblePhotoIndex, syncSwiperToPhotoIndex]);

  if (slideCount === 0) {
    return (
      <div className={cn("relative w-full bg-slate-100", GALLERY_TOP_CLEARANCE, GALLERY_HEIGHT)}>
        <div className="flex size-full flex-col items-center justify-center gap-2 text-emerald-800/25">
          <Package className="size-10" />
          <span className="text-[10px] font-bold">بدون تصویر</span>
        </div>
      </div>
    );
  }

  return (
    <>
      <div className={cn("relative w-full", GALLERY_TOP_CLEARANCE)}>
        <Swiper
          className={cn("w-full", GALLERY_HEIGHT)}
          onSwiper={setSwiperRef}
          onSlideChange={(swiper) => {
            setActiveIndex(swiper.activeIndex);
            if (hasVideo && swiper.activeIndex !== 0) stopVideoPlayback();
          }}
        >
          {hasVideo && listingVideo ? (
            <SwiperSlide>
              <div className={cn("relative size-full bg-black", GALLERY_HEIGHT)}>
                {videoPlaying && activeIndex === 0 ? (
                  <ListingVideoPlayer
                    video={listingVideo}
                    layout="fill"
                    objectFit="cover"
                    autoPlay
                    muted={false}
                    loop={false}
                    controls
                    playsInline
                    poster={listingVideo.thumbnailUrl ?? videoCover ?? undefined}
                    className="min-h-0! bg-transparent!"
                    onEnded={() => stopVideoPlayback()}
                  />
                ) : (
                  <button
                    type="button"
                    className="relative size-full"
                    onClick={startVideoPlayback}
                    aria-label="پخش ویدیو"
                  >
                    {videoCover ? (
                      <Image
                        src={videoCover}
                        alt=""
                        fill
                        unoptimized
                        className="object-cover opacity-80"
                      />
                    ) : null}
                    <span className="absolute inset-0 flex items-center justify-center bg-black/25">
                      <span className="flex size-14 items-center justify-center rounded-full bg-white/90 text-primary shadow-lg">
                        <Play className="size-7 fill-current" />
                      </span>
                    </span>
                  </button>
                )}
              </div>
            </SwiperSlide>
          ) : null}

          {imageUrls.map((url, index) => (
            <SwiperSlide key={`image-${index}`}>
              <button
                type="button"
                className={cn("relative block size-full cursor-zoom-in bg-slate-50", GALLERY_HEIGHT)}
                onClick={() => openPhoto(index)}
                aria-label={`${listing.title} - ${index + 1}`}
              >
                <Image
                  src={url}
                  alt={listing.title}
                  fill
                  unoptimized
                  aboveFold={index === 0}
                  sizes="(max-width: 28rem) 100vw, 448px"
                  className="object-cover transition-transform hover:scale-[1.02]"
                />
              </button>
            </SwiperSlide>
          ))}
        </Swiper>

        {(hasVideo || hasPhotos) && (
          <div className="absolute bottom-3 left-1/2 z-20 -translate-x-1/2">
            <div className="flex gap-1 rounded-full border border-white/10 bg-black/60 px-1 py-0.5 shadow-lg backdrop-blur-md">
              {hasVideo ? (
                <button
                  type="button"
                  onClick={startVideoPlayback}
                  className={cn(
                    "rounded-full px-4 py-0.5 text-[11px] font-medium transition-all duration-300",
                    activeIndex === 0 || videoPlaying
                      ? "scale-105 bg-white text-black shadow-sm"
                      : "bg-transparent text-white/85 hover:scale-105 hover:bg-white/15 hover:text-white",
                  )}
                >
                  ویدیو
                </button>
              ) : null}
              {hasPhotos ? (
                <button
                  type="button"
                  onClick={() => swiperRef?.slideTo(hasVideo ? 1 : 0)}
                  className={cn(
                    "rounded-full px-4 py-0.5 text-[11px] font-medium transition-all duration-300",
                    (hasVideo && activeIndex > 0) || (!hasVideo && activeIndex >= 0)
                      ? "scale-105 bg-white text-black shadow-sm"
                      : "bg-transparent text-white/85 hover:scale-105 hover:bg-white/15 hover:text-white",
                  )}
                >
                  {hasVideo
                    ? activeIndex > 0
                      ? `عکس ${activeIndex}/${imageUrls.length}`
                      : `عکس ${imageUrls.length}`
                    : `عکس ${activeIndex + 1}/${imageUrls.length}`}
                </button>
              ) : null}
            </div>
          </div>
        )}
      </div>

      <PhotoSlider
        images={sliderImages}
        visible={visiblePhotoIndex >= 0}
        index={visiblePhotoIndex >= 0 ? visiblePhotoIndex : 0}
        onIndexChange={(index) => {
          onPhotoIndexChange(index);
          syncSwiperToPhotoIndex(index);
        }}
        onClose={closePhoto}
        maskOpacity={0.92}
        bannerVisible={false}
      />
    </>
  );
};

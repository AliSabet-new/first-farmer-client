"use client";

import { useCallback, useMemo, useState } from "react";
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
import { cn } from "@/lib/utils";

import "swiper/css";
import "react-photo-view/dist/react-photo-view.css";

type SupplierListingGalleryProps = {
  listing: SupplierListingDetail;
  /** Soft card hero (object-contain) vs full-bleed storefront gallery. */
  variant?: "default" | "contained";
};

export const SupplierListingGallery = ({
  listing,
  variant = "default",
}: SupplierListingGalleryProps) => {
  const contained = variant === "contained";
  const galleryHeight = contained
    ? "aspect-square max-h-[320px] h-auto"
    : "h-[322px]";
  const [activeIndex, setActiveIndex] = useState(0);
  const [swiperRef, setSwiperRef] = useState<SwiperType | null>(null);
  const [videoPlaying, setVideoPlaying] = useState(false);
  const [lightboxIndex, setLightboxIndex] = useState(-1);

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
  const slideCount = imageUrls.length + (hasVideo ? 1 : 0);
  const photoSlideOffset = hasVideo ? 1 : 0;
  const videoCover = listingVideo?.thumbnailUrl ?? imageUrls[0] ?? null;

  const stopVideoPlayback = useCallback(() => {
    setVideoPlaying(false);
  }, []);

  const startVideoPlayback = useCallback(() => {
    if (!hasVideo) return;
    swiperRef?.slideTo(0);
    setVideoPlaying(true);
  }, [hasVideo, swiperRef]);

  if (slideCount === 0) {
    return (
      <div className={cn("relative w-full bg-slate-100", galleryHeight)}>
        <div className="flex size-full flex-col items-center justify-center gap-2 text-emerald-800/25">
          <Package className="size-10" />
          <span className="text-[10px] font-bold">بدون تصویر</span>
        </div>
      </div>
    );
  }

  return (
    <>
      <div className="relative w-full">
        <Swiper
          className={cn("w-full", galleryHeight)}
          onSwiper={setSwiperRef}
          onSlideChange={(swiper) => {
            setActiveIndex(swiper.activeIndex);
            if (hasVideo && swiper.activeIndex !== 0) stopVideoPlayback();
          }}
        >
          {hasVideo && listingVideo ? (
            <SwiperSlide>
              <div className={cn("relative size-full bg-black", galleryHeight)}>
                {videoPlaying && activeIndex === 0 ? (
                  <ListingVideoPlayer
                    video={listingVideo}
                    layout="fill"
                    objectFit="contain"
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
                className={cn(
                  "relative block size-full cursor-zoom-in bg-slate-50",
                  contained && "p-2",
                )}
                onClick={() => setLightboxIndex(index)}
              >
                <Image
                  src={url}
                  alt={listing.title}
                  fill
                  unoptimized
                  sizes="(max-width: 28rem) 100vw, 448px"
                  className={cn(
                    contained
                      ? "object-contain transition-transform duration-300 hover:scale-105"
                      : "object-cover",
                  )}
                />
              </button>
            </SwiperSlide>
          ))}
        </Swiper>

        {slideCount > 1 ? (
          <div className="absolute inset-x-0 bottom-3 z-10 flex justify-center gap-1.5">
            {Array.from({ length: slideCount }).map((_, index) => (
              <button
                key={index}
                type="button"
                aria-label={`اسلاید ${index + 1}`}
                onClick={() => swiperRef?.slideTo(index)}
                className={cn(
                  "h-1.5 rounded-full shadow-[0_1px_3px_rgba(0,0,0,0.2)] transition-all",
                  activeIndex === index ? "w-5 bg-white" : "w-1.5 bg-white/60",
                )}
              />
            ))}
          </div>
        ) : null}

        {imageUrls.length > 1 ? (
          <span className="absolute left-4 top-4 z-10 rounded-full bg-black/45 px-2 py-0.5 text-[10px] font-bold text-white backdrop-blur">
            {hasVideo && activeIndex > 0
              ? `عکس ${activeIndex - photoSlideOffset + 1}/${imageUrls.length}`
              : hasVideo
                ? `${imageUrls.length.toLocaleString("fa-IR")} تصویر`
                : `${activeIndex + 1}/${imageUrls.length}`}
          </span>
        ) : null}
      </div>

      <PhotoSlider
        images={sliderImages}
        visible={lightboxIndex >= 0}
        index={lightboxIndex >= 0 ? lightboxIndex : 0}
        onIndexChange={(index) => {
          setLightboxIndex(index);
          swiperRef?.slideTo(index + photoSlideOffset);
        }}
        onClose={() => setLightboxIndex(-1)}
      />
    </>
  );
};

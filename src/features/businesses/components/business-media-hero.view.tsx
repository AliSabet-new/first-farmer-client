"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { Image } from "@/components/app-image";
import { Play } from "lucide-react";
import { PhotoSlider } from "react-photo-view";
import { Swiper, SwiperSlide } from "swiper/react";
import type { Swiper as SwiperType } from "swiper";

import { useGalleryUrlSync } from "@/hooks/use-gallery-url-sync";

import { resolveStorageUrl } from "@/features/profile/profile.utils";
import type { ListingVideo } from "@/features/video/api/video.types";
import { ListingVideoPlayer } from "@/features/video/components/listing-video-player.view";
import {
  resolveListingEmbedUrl,
  resolveListingStreamUrl,
  toListingVideo,
} from "@/features/video/utils/listing-video.utils";
import { cn } from "@/lib/utils";

import "swiper/css";
import "react-photo-view/dist/react-photo-view.css";

type RawBusinessVideo = {
  publicId: string;
  title?: string | null;
  status?: string;
  playerUrl?: string | null;
  hlsUrl?: string | null;
  mp4Url?: string | null;
  thumbnailUrl?: string | null;
  durationSec?: number | null;
} | null;

type BusinessMediaHeroProps = {
  coverUrl?: string | null;
  galleryUrls?: string[];
  video?: RawBusinessVideo;
  className?: string;
};

type HeroSlide =
  | { kind: "video"; key: string; video: ListingVideo; poster?: string | null }
  | { kind: "image"; key: string; src: string };

const HERO_HEIGHT = "h-56";

/** Absolute URL for external VOD posters (Arvan may send //cdn…). */
const resolvePosterUrl = (value?: string | null): string | null => {
  if (!value?.trim()) return null;
  const trimmed = value.trim();
  if (trimmed.startsWith("//")) return `https:${trimmed}`;
  if (trimmed.startsWith("http://") || trimmed.startsWith("https://")) {
    return trimmed;
  }
  return resolveStorageUrl(trimmed) || trimmed;
};

const toPlayableListing = (
  video: NonNullable<RawBusinessVideo>,
): ListingVideo | null => {
  const listing = toListingVideo({
    publicId: video.publicId,
    title: video.title ?? null,
    status: (video.status as ListingVideo["status"]) ?? "ready",
    playerUrl: video.playerUrl ?? null,
    hlsUrl: video.hlsUrl ?? null,
    mp4Url: video.mp4Url ?? null,
    thumbnailUrl: resolvePosterUrl(video.thumbnailUrl),
    durationSec: video.durationSec ?? null,
  });
  if (!resolveListingStreamUrl(listing) && !resolveListingEmbedUrl(listing)) {
    return null;
  }
  return listing;
};

const normalizeImageUrl = (value: string) => resolveStorageUrl(value) || value;

export const BusinessMediaHero = ({
  coverUrl,
  galleryUrls = [],
  video,
  className,
}: BusinessMediaHeroProps) => {
  const [activeIndex, setActiveIndex] = useState(0);
  const [swiperRef, setSwiperRef] = useState<SwiperType | null>(null);
  const [videoPlaying, setVideoPlaying] = useState(false);

  const slides = useMemo<HeroSlide[]>(() => {
    const next: HeroSlide[] = [];
    const seen = new Set<string>();

    if (video?.publicId) {
      const listing = toPlayableListing(video);
      if (listing) {
        next.push({
          kind: "video",
          key: `video-${listing.publicId}`,
          video: listing,
          poster: listing.thumbnailUrl,
        });
      }
    }

    const pushImage = (raw: string | null | undefined, keyPrefix: string) => {
      if (!raw) return;
      const src = normalizeImageUrl(raw);
      if (!src || seen.has(src)) return;
      seen.add(src);
      next.push({ kind: "image", key: `${keyPrefix}-${src}`, src });
    };

    pushImage(coverUrl, "cover");
    for (const url of galleryUrls) {
      pushImage(url, "gallery");
    }

    return next;
  }, [coverUrl, galleryUrls, video]);

  const hasVideo = slides[0]?.kind === "video";
  const photoUrls = useMemo(
    () => slides.filter((slide) => slide.kind === "image").map((slide) => slide.src),
    [slides],
  );
  const sliderImages = useMemo(
    () => photoUrls.map((src, index) => ({ src, key: index })),
    [photoUrls],
  );
  const photoSlideOffset = hasVideo ? 1 : 0;
  const { visiblePhotoIndex, openPhoto, onPhotoIndexChange, closePhoto } = useGalleryUrlSync({
    photoCount: photoUrls.length,
  });

  const syncSwiperToPhotoIndex = useCallback(
    (photoIndex: number) => {
      swiperRef?.slideTo(photoIndex + photoSlideOffset);
    },
    [photoSlideOffset, swiperRef],
  );

  useEffect(() => {
    if (visiblePhotoIndex >= 0) syncSwiperToPhotoIndex(visiblePhotoIndex);
  }, [syncSwiperToPhotoIndex, visiblePhotoIndex]);

  const photoCountLabel = () => {
    if (photoUrls.length === 0) return "";
    if (hasVideo) {
      if (activeIndex > 0) return `عکس ${activeIndex}/${photoUrls.length}`;
      return `عکس ${photoUrls.length}`;
    }
    return `عکس ${activeIndex + 1}/${photoUrls.length}`;
  };

  const total = slides.length;

  if (total === 0) {
    return (
      <div
        className={cn(
          "relative w-full overflow-hidden rounded-2xl bg-linear-to-br from-emerald-800 via-emerald-700 to-lime-700",
          HERO_HEIGHT,
          className,
        )}
      >
        <div
          className="absolute inset-0 opacity-30"
          style={{
            backgroundImage:
              "radial-gradient(circle at 18% 110%, rgba(255,255,255,0.45) 0, transparent 42%), radial-gradient(circle at 88% -10%, rgba(255,255,255,0.28) 0, transparent 38%)",
          }}
        />
      </div>
    );
  }

  return (
    <>
      <div
        className={cn(
          "relative w-full overflow-hidden rounded-2xl bg-emerald-950 shadow-[0_8px_28px_rgba(23,29,24,0.12)] select-none",
          HERO_HEIGHT,
          className,
        )}
      >
        <Swiper
          key={`business-gallery-${total}`}
          slidesPerView={1}
          spaceBetween={0}
          speed={420}
          allowTouchMove
          onSwiper={setSwiperRef}
          onSlideChange={(instance) => {
            setActiveIndex(instance.activeIndex);
            if (slides[instance.activeIndex]?.kind !== "video") {
              setVideoPlaying(false);
            }
          }}
          className="h-full! w-full!"
        >
          {slides.map((slide, index) => (
            <SwiperSlide
              key={slide.key}
              className="relative! h-full! overflow-hidden!"
            >
              {slide.kind === "video" ? (
                <div className="absolute inset-0 bg-black">
                  {videoPlaying && activeIndex === index ? (
                    <ListingVideoPlayer
                      video={slide.video}
                      layout="fill"
                      objectFit="contain"
                      autoPlay
                      muted={false}
                      loop={false}
                      controls
                      playsInline
                      className="min-h-0! bg-transparent!"
                      onEnded={() => setVideoPlaying(false)}
                    />
                  ) : (
                    <button
                      type="button"
                      onClick={() => {
                        swiperRef?.slideTo(0);
                        setVideoPlaying(true);
                      }}
                      className="absolute inset-0 cursor-pointer bg-black"
                      aria-label="پخش ویدیو"
                    >
                      {slide.poster ? (
                        // Native img: Arvan CDN hosts are outside next/image remotePatterns.
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={slide.poster}
                          alt=""
                          className="absolute inset-0 h-full w-full object-contain"
                          loading={index === 0 ? "eager" : "lazy"}
                          decoding="async"
                        />
                      ) : null}
                      <div className="absolute inset-0 bg-black/20" />
                      <div className="absolute inset-0 flex items-center justify-center">
                        <span className="flex size-14 items-center justify-center rounded-full bg-white/95 text-primary shadow-lg ring-1 ring-black/5 transition active:scale-95">
                          <Play className="ml-0.5 size-7 fill-current" />
                        </span>
                      </div>
                    </button>
                  )}
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    setVideoPlaying(false);
                    openPhoto(index - photoSlideOffset);
                  }}
                  className="absolute inset-0 cursor-zoom-in"
                  aria-label={`تصویر ${index - photoSlideOffset + 1}`}
                >
                  <Image
                    src={slide.src}
                    alt=""
                    fill
                    unoptimized
                    aboveFold={index === 0}
                    sizes="(max-width: 28rem) 100vw, 28rem"
                    className="object-cover"
                  />
                </button>
              )}
            </SwiperSlide>
          ))}
        </Swiper>

        {(hasVideo || photoUrls.length > 1) && !videoPlaying ? (
          <div className="absolute bottom-3 left-1/2 z-20 -translate-x-1/2">
            <div className="flex gap-1 rounded-full border border-white/10 bg-black/60 px-1 py-0.5 shadow-lg backdrop-blur-md">
              {hasVideo ? (
                <button
                  type="button"
                  onClick={() => {
                    swiperRef?.slideTo(0);
                    setVideoPlaying(true);
                  }}
                  className={cn(
                    "rounded-full px-4 py-0.5 text-[11px] font-medium transition-all duration-300",
                    activeIndex === 0
                      ? "scale-105 bg-white text-black shadow-sm"
                      : "bg-transparent text-white/85",
                  )}
                >
                  ویدیو
                </button>
              ) : null}
              {photoUrls.length > 0 ? (
                <button
                  type="button"
                  onClick={() => swiperRef?.slideTo(photoSlideOffset)}
                  className={cn(
                    "rounded-full px-4 py-0.5 text-[11px] font-medium transition-all duration-300",
                    (hasVideo && activeIndex > 0) || (!hasVideo && activeIndex >= 0)
                      ? "scale-105 bg-white text-black shadow-sm"
                      : "bg-transparent text-white/85",
                  )}
                >
                  {photoCountLabel()}
                </button>
              ) : null}
            </div>
          </div>
        ) : null}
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

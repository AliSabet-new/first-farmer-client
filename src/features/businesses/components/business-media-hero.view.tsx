"use client";

import { useMemo, useState } from "react";
import { Image } from "@/components/app-image";
import { Play } from "lucide-react";
import { Pagination } from "swiper/modules";
import { Swiper, SwiperSlide } from "swiper/react";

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
import "swiper/css/pagination";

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

  const total = slides.length;
  const hasMultiple = total > 1;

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
    <div
      className={cn(
        "relative w-full overflow-hidden rounded-2xl bg-emerald-950 shadow-[0_8px_28px_rgba(23,29,24,0.12)] select-none",
        HERO_HEIGHT,
        className,
      )}
    >
      <Swiper
        key={`business-gallery-${total}`}
        modules={[Pagination]}
        slidesPerView={1}
        spaceBetween={0}
        speed={420}
        allowTouchMove
        onSlideChange={(instance) => {
          setActiveIndex(instance.activeIndex);
          if (slides[instance.activeIndex]?.kind !== "video") {
            setVideoPlaying(false);
          }
        }}
        pagination={
          hasMultiple
            ? {
                clickable: true,
                dynamicBullets: total > 5,
              }
            : false
        }
        className={cn(
          "h-full! w-full!",
          "[&_.swiper-pagination]:bottom-3!",
          "[&_.swiper-pagination-bullet]:bg-white/45!",
          "[&_.swiper-pagination-bullet]:opacity-100!",
          "[&_.swiper-pagination-bullet-active]:bg-white!",
          "[&_.swiper-pagination-bullet-active]:w-3.5!",
          "[&_.swiper-pagination-bullet-active]:rounded-full!",
          videoPlaying && "[&_.swiper-pagination]:hidden!",
        )}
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
                    onClick={() => setVideoPlaying(true)}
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
              <Image
                src={slide.src}
                alt=""
                fill
                unoptimized
                aboveFold={index === 0}
                sizes="(max-width: 28rem) 100vw, 28rem"
                className="object-cover"
              />
            )}
          </SwiperSlide>
        ))}
      </Swiper>
    </div>
  );
};

"use client";

import { useMemo, useState, useSyncExternalStore } from "react";
import { Image } from "@/components/app-image";
import { Autoplay, EffectFade } from "swiper/modules";
import { Swiper, SwiperSlide } from "swiper/react";
import type { Swiper as SwiperType } from "swiper";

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
import "swiper/css/effect-fade";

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

const IMAGE_DELAY_MS = 3800;
const IMAGE_DELAY_REDUCED_MS = 7000;
const HERO_HEIGHT = "h-40";

const usePrefersReducedMotion = () =>
  useSyncExternalStore(
    (onStoreChange) => {
      const media = window.matchMedia("(prefers-reduced-motion: reduce)");
      media.addEventListener("change", onStoreChange);
      return () => media.removeEventListener("change", onStoreChange);
    },
    () => window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    () => false,
  );

const toPlayableListing = (video: NonNullable<RawBusinessVideo>): ListingVideo | null => {
  const listing = toListingVideo({
    publicId: video.publicId,
    title: video.title ?? null,
    status: (video.status as ListingVideo["status"]) ?? "ready",
    playerUrl: video.playerUrl ?? null,
    hlsUrl: video.hlsUrl ?? null,
    mp4Url: video.mp4Url ?? null,
    thumbnailUrl: video.thumbnailUrl ?? null,
    durationSec: video.durationSec ?? null,
  });
  if (!resolveListingStreamUrl(listing) && !resolveListingEmbedUrl(listing)) return null;
  return listing;
};

const normalizeImageUrl = (value: string) => resolveStorageUrl(value) || value;

const AmbientImage = ({
  src,
  priority,
  reduceMotion,
  active,
}: {
  src: string;
  priority?: boolean;
  reduceMotion: boolean;
  active: boolean;
}) => (
  <div className="absolute inset-0 overflow-hidden bg-emerald-950">
    <Image
      src={src}
      alt=""
      fill
      unoptimized
      priority={priority}
      sizes="(max-width: 28rem) 100vw, 28rem"
      className="scale-125 object-cover opacity-70 blur-2xl"
      aria-hidden
    />
    <Image
      src={src}
      alt=""
      fill
      unoptimized
      priority={priority}
      sizes="(max-width: 28rem) 100vw, 28rem"
      className={cn(
        "object-cover object-center transition-transform duration-[5.5s] ease-out",
        !reduceMotion && active ? "scale-105" : "scale-100",
      )}
    />
    <div className="absolute inset-0 bg-black/15 backdrop-blur-[1px]" />
  </div>
);

export const BusinessMediaHero = ({
  coverUrl,
  galleryUrls = [],
  video,
  className,
}: BusinessMediaHeroProps) => {
  const reduceMotion = usePrefersReducedMotion();
  const [activeIndex, setActiveIndex] = useState(0);
  const [swiper, setSwiper] = useState<SwiperType | null>(null);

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
  const enableLoop = total > 1;

  const syncAutoplayForSlide = (instance: SwiperType, index: number) => {
    const slide = slides[index];
    if (!instance.autoplay) return;
    if (slide?.kind === "video") {
      instance.autoplay.stop();
    } else if (enableLoop) {
      instance.autoplay.start();
    }
  };

  if (total === 0) {
    return (
      <div
        className={cn(
          "relative w-full overflow-hidden bg-linear-to-br from-emerald-800 via-emerald-700 to-lime-700",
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
        <div className="absolute inset-x-0 bottom-0 h-16 bg-linear-to-t from-[#f6f8f6] via-[#f6f8f6]/70 to-transparent" />
      </div>
    );
  }

  return (
    <div
      className={cn(
        "pointer-events-none relative w-full overflow-hidden bg-emerald-950 select-none",
        HERO_HEIGHT,
        className,
      )}
      aria-hidden
    >
      <Swiper
        key={`business-banner-${total}-${enableLoop ? "loop" : "single"}`}
        modules={[Autoplay, EffectFade]}
        effect="fade"
        fadeEffect={{ crossFade: true }}
        allowTouchMove={false}
        simulateTouch={false}
        slidesPerView={1}
        spaceBetween={0}
        autoplay={
          enableLoop
            ? {
                delay: reduceMotion ? IMAGE_DELAY_REDUCED_MS : IMAGE_DELAY_MS,
                disableOnInteraction: false,
                pauseOnMouseEnter: false,
              }
            : false
        }
        loop={enableLoop}
        speed={reduceMotion ? 0 : 900}
        onSwiper={(instance) => {
          setSwiper(instance);
          syncAutoplayForSlide(instance, instance.realIndex);
        }}
        onSlideChange={(instance) => {
          setActiveIndex(instance.realIndex);
          syncAutoplayForSlide(instance, instance.realIndex);
        }}
        className="h-full! w-full!"
      >
        {slides.map((slide, index) => {
          const isActive = activeIndex === index;
          return (
            <SwiperSlide key={slide.key} className="relative! h-full! overflow-hidden!">
              {slide.kind === "video" ? (
                <>
                  {slide.poster ? (
                    <AmbientImage
                      src={slide.poster}
                      priority={index === 0}
                      reduceMotion={reduceMotion}
                      active={isActive}
                    />
                  ) : (
                    <div className="absolute inset-0 bg-emerald-950" />
                  )}
                  {isActive ? (
                    <div className="absolute inset-0">
                      <ListingVideoPlayer
                        video={slide.video}
                        layout="fill"
                        objectFit="cover"
                        autoPlay
                        muted
                        loop={!enableLoop}
                        controls={false}
                        playsInline
                        className="min-h-0! bg-transparent!"
                        onEnded={() => {
                          if (!enableLoop) return;
                          swiper?.slideNext();
                        }}
                      />
                      <div className="absolute inset-0 bg-black/10 backdrop-blur-[0.5px]" />
                    </div>
                  ) : null}
                </>
              ) : (
                <AmbientImage
                  src={slide.src}
                  priority={index === 0}
                  reduceMotion={reduceMotion}
                  active={isActive}
                />
              )}
            </SwiperSlide>
          );
        })}
      </Swiper>

      <div className="absolute inset-0 bg-linear-to-b from-black/55 via-black/15 to-transparent" />
      <div className="absolute inset-x-0 bottom-0 h-16 bg-linear-to-t from-[#f6f8f6] via-[#f6f8f6]/80 to-transparent" />
    </div>
  );
};

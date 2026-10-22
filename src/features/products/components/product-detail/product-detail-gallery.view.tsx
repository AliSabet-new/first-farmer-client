"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { ListingImage, type ListingImageKind } from "@/components/app-image";
import { ListingVideoPlayBadge } from "@/features/listing-detail/components/listing-video-play-badge.view";
import { PhotoSlider } from "react-photo-view";
import { Swiper, SwiperSlide } from "swiper/react";
import type { Swiper as SwiperType } from "swiper";

import { useGalleryUrlSync } from "@/hooks/use-gallery-url-sync";
import {
  getPromotionBadgeTone,
  promotionBadgeClassName,
  PROMOTION_TIER,
} from "@/lib/listing-promotion";
import { cn } from "@/lib/utils";

import {
  NO_ADS_IMAGE,
  NO_PRODUCT_IMAGE,
} from "@/features/ads/api/listing-media.utils";
import type { ProductDetail } from "@/features/products/api/product-detail.types";
import { ListingVideoPlayer } from "@/features/video/components/listing-video-player.view";
import {
  resolveListingEmbedUrl,
  resolveListingStreamUrl,
  toListingVideo,
} from "@/features/video/utils/listing-video.utils";

import "swiper/css";
import "react-photo-view/dist/react-photo-view.css";

const GALLERY_HEIGHT = "h-[322px]";

type ProductDetailGalleryProps = {
  product: ProductDetail;
  placeholderImage?: string;
};

const galleryKind = (placeholderImage: string): ListingImageKind =>
  placeholderImage === NO_ADS_IMAGE ? "ad" : "product";

function shouldShowGalleryBadge(product: ProductDetail) {
  const tier = product.promotionTier;
  if (!tier || tier === PROMOTION_TIER.NONE || tier === PROMOTION_TIER.UPGRADE) return false;
  if (tier === PROMOTION_TIER.SPECIAL_SALE) {
    if (!product.promotionUntil) return false;
    return new Date(product.promotionUntil).getTime() > Date.now();
  }
  return Boolean(product.promotionBadgeLabel);
}

export const ProductDetailGallery = ({
  product,
  placeholderImage = NO_PRODUCT_IMAGE,
}: ProductDetailGalleryProps) => {
  const kind = galleryKind(placeholderImage);
  const [activeIndex, setActiveIndex] = useState(0);
  const [swiperRef, setSwiperRef] = useState<SwiperType | null>(null);
  const [videoPlaying, setVideoPlaying] = useState(false);

  const photoUrls = useMemo(() => product.images.map((image) => image.url), [product.images]);
  const sliderImages = useMemo(
    () => photoUrls.map((src, index) => ({ src, key: index })),
    [photoUrls],
  );
  const listingVideo = useMemo(() => {
    const video = product.video;
    if (!video) return null;

    const publicId = video.publicId?.trim() || `listing-${product.id}-video`;
    const candidate = toListingVideo({
      publicId,
      title: video.title ?? null,
      status: video.status ?? "ready",
      playerUrl: video.playerUrl ?? null,
      hlsUrl: video.hlsUrl ?? null,
      mp4Url: video.mp4Url ?? null,
      thumbnailUrl: video.thumbnailUrl ?? null,
    });

    // Legacy media rows may only expose a file URL — treat it as a stream candidate.
    if (!resolveListingStreamUrl(candidate) && !resolveListingEmbedUrl(candidate)) {
      if (video.url && (video.mediaKind === "VIDEO" || Boolean(video.publicId))) {
        if (/\.m3u8(\?|$)/i.test(video.url)) {
          candidate.hlsUrl = video.url;
        } else if (/\.(mp4|webm|ogg|mov)(\?|$)/i.test(video.url)) {
          candidate.mp4Url = video.url;
        } else {
          candidate.playerUrl = video.url;
        }
      }
    }

    if (!resolveListingStreamUrl(candidate) && !resolveListingEmbedUrl(candidate)) {
      return null;
    }

    return candidate;
  }, [product.id, product.video]);

  const hasVideo = Boolean(listingVideo);
  const hasPhotos = photoUrls.length > 0;
  const hasNoMedia = !hasVideo && !hasPhotos;
  const videoCover =
    listingVideo?.thumbnailUrl ?? product.video?.thumbnailUrl ?? product.images[0]?.url ?? null;

  const { visiblePhotoIndex, openPhoto, onPhotoIndexChange, closePhoto } = useGalleryUrlSync({
    photoCount: photoUrls.length,
  });

  const syncSwiperToPhotoIndex = useCallback(
    (photoIndex: number) => {
      const swiperIndex = hasVideo ? photoIndex + 1 : photoIndex;
      swiperRef?.slideTo(swiperIndex);
    },
    [hasVideo, swiperRef],
  );

  const syncSwiperToVideo = useCallback(() => {
    if (!hasVideo) return;
    swiperRef?.slideTo(0);
  }, [hasVideo, swiperRef]);

  const startVideoPlayback = useCallback(() => {
    if (!hasVideo) return;
    syncSwiperToVideo();
    setVideoPlaying(true);
  }, [hasVideo, syncSwiperToVideo]);

  const stopVideoPlayback = useCallback(() => {
    setVideoPlaying(false);
  }, []);

  // Keep the carousel in sync with URL-driven photo lightbox state.
  useEffect(() => {
    if (visiblePhotoIndex >= 0) {
      syncSwiperToPhotoIndex(visiblePhotoIndex);
    }
  }, [visiblePhotoIndex, syncSwiperToPhotoIndex]);

  const getPhotoCountLabel = () => {
    if (!hasPhotos) return "";

    if (hasVideo) {
      if (activeIndex > 0) return `عکس ${activeIndex}/${photoUrls.length}`;
      return `عکس ${photoUrls.length}`;
    }

    return `عکس ${activeIndex + 1}/${photoUrls.length}`;
  };

  const showBadge = shouldShowGalleryBadge(product);
  const badgeTone = showBadge ? getPromotionBadgeTone(product.promotionTier) : null;

  return (
    <>
      <div className="relative mt-14 w-full">
        <div className="relative">
          {showBadge && badgeTone && product.promotionBadgeLabel ? (
            <div className="absolute right-2 top-8 z-30">
              <span
                className={cn(
                  "inline-flex rounded-md px-2 py-1 text-xs font-semibold shadow-sm",
                  promotionBadgeClassName(badgeTone),
                )}
              >
                {product.promotionBadgeLabel}
              </span>
            </div>
          ) : null}

          <Swiper
            loop={false}
            spaceBetween={10}
            slidesPerView={1}
            centeredSlides
            onSwiper={setSwiperRef}
            onSlideChange={(swiper) => {
              setActiveIndex(swiper.activeIndex);
              if (hasVideo && swiper.activeIndex !== 0) {
                stopVideoPlayback();
              }
            }}
            className={cn(GALLERY_HEIGHT, "w-full")}
          >
            {hasVideo && listingVideo ? (
              <SwiperSlide>
                <div className={cn("relative w-full bg-black", GALLERY_HEIGHT)}>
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
                      poster={listingVideo.thumbnailUrl ?? videoCover}
                      className="min-h-0! bg-transparent!"
                      onEnded={() => stopVideoPlayback()}
                    />
                  ) : (
                    <button
                      type="button"
                      onClick={startVideoPlayback}
                      className={cn("relative w-full cursor-pointer", GALLERY_HEIGHT)}
                      aria-label="پخش ویدیو"
                    >
                      {videoCover ? (
                        <ListingImage
                          kind={kind}
                          src={videoCover}
                          alt="کاور ویدیو"
                          fill
                          unoptimized
                          className="object-cover"
                        />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center bg-gray-200 text-sm text-gray-500">
                          ویدیو
                        </div>
                      )}
                      <div className="absolute inset-0 flex items-center justify-center">
                        <ListingVideoPlayBadge size="lg" />
                      </div>
                    </button>
                  )}
                </div>
              </SwiperSlide>
            ) : null}

            {hasPhotos ? (
              photoUrls.map((url, index) => (
                <SwiperSlide key={`${product.id}-photo-${index}`}>
                  <button
                    type="button"
                    onClick={() => openPhoto(index)}
                    className={cn("relative w-full cursor-zoom-in", GALLERY_HEIGHT)}
                    aria-label={`${product.title} - ${index + 1}`}
                  >
                    <ListingImage
                      kind={kind}
                      src={url}
                      alt={`${product.title} - ${index + 1}`}
                      fill
                      unoptimized
                      aboveFold={index === 0}
                      className="object-cover transition-transform hover:scale-[1.02]"
                    />
                  </button>
                </SwiperSlide>
              ))
            ) : hasNoMedia ? (
              <SwiperSlide>
                <div className={cn("relative w-full", GALLERY_HEIGHT)}>
                  <ListingImage
                    kind={kind}
                    src={placeholderImage}
                    alt={product.title}
                    fill
                    aboveFold
                    className="object-contain p-10"
                  />
                </div>
              </SwiperSlide>
            ) : null}
          </Swiper>

          {(hasVideo || hasPhotos) && !videoPlaying ? (
            <div className="absolute bottom-3 left-1/2 z-20 -translate-x-1/2">
              <div className="flex gap-1 rounded-full bg-[#717274] px-1 py-0.5 shadow-lg">
                {hasVideo ? (
                  <button
                    type="button"
                    onClick={startVideoPlayback}
                    className={cn(
                      "rounded-full px-4 text-[11px] font-medium transition-all duration-300",
                      activeIndex === 0
                        ? "scale-105 bg-[#dfe0d2] text-slate-800 shadow-sm"
                        : "bg-transparent text-white/90 hover:scale-105",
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
                      "rounded-full px-4  text-[11px] font-medium transition-all duration-300",
                      (hasVideo && activeIndex > 0) || (!hasVideo && activeIndex >= 0)
                        ? "scale-105 bg-[#dfe0d2] text-slate-800 shadow-sm"
                        : "bg-transparent text-white/90 hover:scale-105",
                    )}
                  >
                    {getPhotoCountLabel()}
                  </button>
                ) : null}
              </div>
            </div>
          ) : null}
        </div>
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

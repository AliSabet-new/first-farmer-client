"use client";

import { useCallback, useEffect, useMemo, useState, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import { Image } from "@/components/app-image";
import { Play } from "lucide-react";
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
import { Z_INDEX } from "@/constants";

import { NO_PRODUCT_IMAGE } from "@/features/ads/api/listing-media.utils";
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

const subscribeNoop = () => () => {};
const clientTrue = () => true;
const serverFalse = () => false;

type ProductDetailGalleryProps = {
  product: ProductDetail;
  placeholderImage?: string;
};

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
  const [activeIndex, setActiveIndex] = useState(0);
  const [swiperRef, setSwiperRef] = useState<SwiperType | null>(null);
  const portalReady = useSyncExternalStore(subscribeNoop, clientTrue, serverFalse);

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

  const {
    visiblePhotoIndex,
    videoOpen,
    openPhoto,
    openVideo,
    onPhotoIndexChange,
    closePhoto,
    closeVideo,
  } = useGalleryUrlSync({ photoCount: photoUrls.length, hasVideo });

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

  // Keep the carousel in sync with URL-driven lightbox/video open state.
  // slideTo updates Swiper; onSlideChange keeps activeIndex current.
  useEffect(() => {
    if (visiblePhotoIndex >= 0) {
      syncSwiperToPhotoIndex(visiblePhotoIndex);
    }
  }, [visiblePhotoIndex, syncSwiperToPhotoIndex]);

  useEffect(() => {
    if (videoOpen) {
      syncSwiperToVideo();
    }
  }, [videoOpen, syncSwiperToVideo]);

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
            onSlideChange={(swiper) => setActiveIndex(swiper.activeIndex)}
            className={cn(GALLERY_HEIGHT, "w-full")}
          >
            {hasVideo ? (
              <SwiperSlide>
                <button
                  type="button"
                  onClick={openVideo}
                  className={cn("relative w-full cursor-pointer", GALLERY_HEIGHT)}
                  aria-label="پخش ویدیو"
                >
                  {videoCover ? (
                    <Image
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
                  <div className="absolute inset-0 bg-black/10" />
                  <div className="absolute inset-0 flex items-center justify-center">
                    <div className="flex h-14 w-14 items-center justify-center rounded-full bg-black/60 text-white">
                      <Play className="ml-0.5 h-7 w-7 fill-current" />
                    </div>
                  </div>
                </button>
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
                    <Image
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
                  <Image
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

          {(hasVideo || hasPhotos) && (
            <div className="absolute bottom-3 left-1/2 z-20 -translate-x-1/2">
              <div className="flex gap-1 rounded-full border border-white/10 bg-black/60 px-1 py-0.5 shadow-lg backdrop-blur-md">
                {hasVideo ? (
                  <button
                    type="button"
                    onClick={() => {
                      syncSwiperToVideo();
                      openVideo();
                    }}
                    className={cn(
                      "rounded-full px-4 py-0.5 text-[11px] font-medium transition-all duration-300",
                      activeIndex === 0 || videoOpen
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
                    {getPhotoCountLabel()}
                  </button>
                ) : null}
              </div>
            </div>
          )}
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

      {videoOpen && listingVideo && portalReady
        ? createPortal(
            <div
              className="fixed inset-0 flex items-center justify-center bg-black/90 p-4"
              style={{ zIndex: Z_INDEX.overlay + 100 }}
              role="dialog"
              aria-modal="true"
              aria-label="پخش ویدیو"
            >
              <button
                type="button"
                onClick={closeVideo}
                className="absolute left-4 top-4 rounded-full bg-white/10 px-3 py-1.5 text-sm text-white"
              >
                بستن
              </button>
              <div className="relative aspect-video w-full max-w-md overflow-hidden rounded-xl bg-black">
                <ListingVideoPlayer
                  video={listingVideo}
                  autoPlay
                  muted
                  controls
                  playsInline
                  poster={listingVideo.thumbnailUrl ?? videoCover}
                  className="h-full w-full"
                />
              </div>
            </div>,
            document.body,
          )
        : null}
    </>
  );
};

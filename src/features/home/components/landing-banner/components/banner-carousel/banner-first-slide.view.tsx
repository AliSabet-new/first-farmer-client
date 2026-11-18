"use client";

import { useRef, useState } from "react";

import { Image } from "@/components/app-image";
import { Link } from "@/components/link";
import type { LandingBannerItem } from "@/features/home/components/landing-banner/api/landing-banner.types";
import { LANDING_BANNER_UPLOAD } from "@/features/home/components/landing-banner/landing-banner.constants";
import { cn } from "@/lib/utils";

const BANNER_IMAGE_SIZES = "(max-width: 28rem) 100vw, 28rem";
const BANNER_IMAGE_QUALITY = 70;

type BannerFirstSlideProps = {
  item: LandingBannerItem;
  onHeroReady?: () => void;
};

/** Static LCP slide — no Swiper dependency so first paint is not blocked. */
export const BannerFirstSlide = ({
  item,
  onHeroReady,
}: BannerFirstSlideProps) => {
  const [loaded, setLoaded] = useState(false);
  const reported = useRef(false);

  const markReady = () => {
    setLoaded(true);
    if (!reported.current) {
      reported.current = true;
      onHeroReady?.();
    }
  };

  const media = (
    <Image
      src={item.imageUrl}
      alt={item.alt}
      fill
      sizes={BANNER_IMAGE_SIZES}
      quality={BANNER_IMAGE_QUALITY}
      aboveFold
      priority
      unoptimized={item.imageUrl.split("?")[0].toLowerCase().endsWith(".gif")}
      className={cn(
        "object-cover object-center transition-opacity duration-500 ease-out",
        loaded ? "opacity-100" : "opacity-0",
      )}
      onLoad={markReady}
    />
  );

  return (
    <div
      className="relative size-full overflow-hidden"
      style={{ aspectRatio: LANDING_BANNER_UPLOAD.aspectRatio }}
    >
      {item.href ? (
        <Link href={item.href} className="absolute inset-0 block">
          {media}
        </Link>
      ) : (
        media
      )}
    </div>
  );
};

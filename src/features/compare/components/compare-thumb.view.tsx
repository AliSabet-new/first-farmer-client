"use client";

import { ListingImage, Image } from "@/components/app-image";
import { cn } from "@/lib/utils";
import {
  resolveAdCoverUrl,
  resolveProductCoverUrl,
} from "@/features/ads/api/listing-media.utils";
import { resolvePriceIconUrl } from "@/features/prices/api/market-price.utils";

type CompareThumbProps = {
  src?: string | null;
  alt: string;
  kind?: "product" | "ad" | "icon" | "generic";
  className?: string;
  size?: "sm" | "md" | "lg" | "hero";
  priority?: boolean;
};

const SIZE = {
  sm: "size-11",
  md: "size-14",
  lg: "size-20",
  hero: "h-44 w-full rounded-none",
} as const;

/** Square cover / commodity icon with letter fallback. */
export const CompareThumb = ({
  src,
  alt,
  kind = "generic",
  className,
  size = "md",
  priority,
}: CompareThumbProps) => {
  const initial = (alt.trim().charAt(0) || "؟").slice(0, 1);
  const resolved =
    kind === "icon"
      ? resolvePriceIconUrl(src)
      : kind === "ad"
        ? resolveAdCoverUrl(src)
        : kind === "product"
          ? resolveProductCoverUrl(src)
          : src?.startsWith("http")
            ? src
            : resolvePriceIconUrl(src) ?? (src ? resolveProductCoverUrl(src) : null);

  const sizesAttr =
    size === "hero" ? "448px" : size === "lg" ? "80px" : size === "md" ? "56px" : "44px";

  return (
    <div
      className={cn(
        "relative shrink-0 overflow-hidden bg-[#e7f4ec] ring-1 ring-[#146b3a]/10",
        size === "hero" ? "rounded-none" : "rounded-xl",
        SIZE[size],
        className,
      )}
    >
      {resolved ? (
        kind === "ad" || kind === "product" ? (
          <ListingImage
            kind={kind}
            src={resolved}
            alt={alt}
            fill
            sizes={sizesAttr}
            priority={priority}
            className="object-cover"
          />
        ) : (
          <Image
            src={resolved}
            alt={alt}
            fill
            sizes={sizesAttr}
            priority={priority}
            className="object-cover"
          />
        )
      ) : (
        <div className="flex h-full w-full items-center justify-center text-base font-black text-[#146b3a]/40">
          {initial}
        </div>
      )}
    </div>
  );
};

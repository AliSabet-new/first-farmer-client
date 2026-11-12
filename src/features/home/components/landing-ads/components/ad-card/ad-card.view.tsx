"use client";

import { ChevronLeft } from "lucide-react";
import { Image, ListingImage } from "@/components/app-image";
import Link from "next/link";

import { ListingVideoPlayBadge } from "@/features/listing-detail/components/listing-video-play-badge.view";
import {
  formatRelativeItemTime,
  shouldShowRelativeItemTime,
} from "@/lib/format-relative-time";
import type { AdCardProps } from "@/features/home/components/landing-ads/components/ad-card/types";

/** Carousel slide ~1.22 of max-w-md column. */
const AD_IMAGE_SIZES = "(max-width: 28rem) 72vw, 20rem";
const AD_IMAGE_QUALITY = 60;

export const AdCard = ({ item, priority = false }: AdCardProps) => {
  const hasDiscount =
    item.discountPercent != null && item.discountedPriceLabel != null;
  const timeLabel = shouldShowRelativeItemTime(item.publishedAt)
    ? formatRelativeItemTime(item.publishedAt)
    : null;
  return (
    <Link
      href={`/ads/${item.id}`}
      className="group flex h-full flex-col overflow-hidden rounded-2xl bg-white shadow-[0_6px_20px_-10px_rgba(15,23,42,0.28)] ring-1 ring-black/5 transition duration-200 active:scale-[0.99]"
    >
      <div className="relative aspect-[2.35/1] overflow-hidden bg-muted">
        <ListingImage
          kind="ad"
          src={item.coverImageUrl}
          alt={item.title}
          fill
          sizes={AD_IMAGE_SIZES}
          quality={AD_IMAGE_QUALITY}
          priority={priority}
          className="object-cover transition duration-500 group-hover:scale-[1.03]"
        />

        {item.hasVideo ? (
          <span className="absolute inset-s-2 top-1.5 z-10">
            <ListingVideoPlayBadge size="sm" />
          </span>
        ) : null}

        {hasDiscount ? (
          <span className="absolute inset-e-2 top-1.5 z-10 rounded-md bg-red-500 px-1.5 py-0.5 text-[10px] font-bold text-white shadow-sm tabular-nums">
            {(item.discountPercent ?? 0).toLocaleString("fa-IR")}٪
          </span>
        ) : null}
      </div>

      <div
        className="flex flex-1 flex-col gap-1.5 px-2.5 py-2 text-right"
        dir="rtl"
      >
        <div className="flex items-start gap-1.5">
          <span className="relative mt-0.5 flex size-9 shrink-0 items-center justify-center overflow-hidden ">
            <Image
              src="/icons/ads-icon.webp"
              alt=""
              width={28}
              height={28}
              className="size-full object-cover"
            />
          </span>
          <div className="min-w-0 flex-1">
            <h3 className="line-clamp-1 text-[13px] font-bold leading-snug text-foreground">
              {item.title}
            </h3>
            {timeLabel || item.cityName ? (
              <p className="mt-0.5 truncate text-[10px] text-muted-foreground">
                {[timeLabel, item.cityName].filter(Boolean).join(" · ")}
              </p>
            ) : null}
          </div>
        </div>

        <div className="mt-auto flex items-center justify-between gap-2 border-t border-border/60 pt-1.5">
          <div className="min-w-0">
            {item.isShopInquiry ? (
              <span className="text-[11px] font-bold text-muted-foreground">
                استعلام بگیرید
              </span>
            ) : item.isNegotiable ? (
              <span className="text-[11px] font-bold text-foreground">
                توافقی
              </span>
            ) : hasDiscount ? (
              <div className="flex flex-wrap items-center gap-x-1.5 gap-y-0.5">
                <span className="inline-flex items-center rounded bg-red-500 px-1 py-0.5 text-[9px] font-bold text-white tabular-nums">
                  {(item.discountPercent ?? 0).toLocaleString("fa-IR")}٪
                </span>
                <span
                  className="text-[12px] font-extrabold text-red-600 tabular-nums"
                  dir="ltr"
                >
                  {item.discountedPriceLabel}
                </span>
                <span
                  className="text-[10px] text-muted-foreground line-through tabular-nums"
                  dir="ltr"
                >
                  {item.priceLabel}
                </span>
                <span className="ms-0.5 text-[9px] font-medium text-muted-foreground">
                  تومان
                </span>
              </div>
            ) : item.priceLabel ? (
              <span
                className="text-[12px] font-extrabold text-primary tabular-nums"
                dir="ltr"
              >
                {item.priceLabel}
                <span className="ms-0.5 text-[9px] font-medium text-muted-foreground">
                  تومان
                </span>
              </span>
            ) : (
              <span className="text-[11px] font-bold text-foreground">
                توافقی
              </span>
            )}
          </div>

          <span className="inline-flex shrink-0 items-center gap-0.5 text-[11px] font-bold text-primary">
            مشاهده
            <ChevronLeft size={13} strokeWidth={2.5} />
          </span>
        </div>
      </div>
    </Link>
  );
};

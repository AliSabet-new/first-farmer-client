"use client";

import { Box, MapPin, Play, Zap } from "lucide-react";
import { Image } from "@/components/app-image";
import Link from "next/link";

import { ListingImageCountBadge } from "@/features/listing-detail/components/listing-image-count-badge.view";
import { getPromotionBadgeTone, promotionBadgeClassName, PROMOTION_TIER } from "@/lib/listing-promotion";
import { PRODUCTS_LIST_SCROLL, saveListScrollBeforeDetail } from "@/lib/list-scroll-session";
import {
  formatRelativeListingTime,
  shouldShowListingTime,
} from "@/features/ads/utils/format-relative-time";
import { processStatusToneClass } from "@/features/products/utils/process-status";

import type { ProductGridCardProps } from "@/features/products/components/product-grid-card/types";

const GRID_IMAGE_SIZES = "(max-width: 28rem) 44vw, 10rem";

export const ProductGridCard = ({ item }: ProductGridCardProps) => {
  const hasDiscount = item.discountPercent != null && item.discountedPriceLabel != null;
  const badgeTone = item.promotionBadgeLabel ? getPromotionBadgeTone(item.promotionTier) : null;
  const showTime = shouldShowListingTime(item.publishedAt);
  const timeLabel = formatRelativeListingTime(item.publishedAt);

  return (
    <Link
      href={`/products/${item.id}`}
      onClick={() => saveListScrollBeforeDetail(PRODUCTS_LIST_SCROLL, item.id)}
      data-products-list-item={String(item.id)}
      className="group block min-w-0 scroll-mt-36 no-underline"
    >
      <article className="flex h-full flex-col overflow-hidden rounded-md border border-gray-200 bg-white shadow-sm transition-all duration-200 hover:border-gray-300 hover:shadow-md">
        <div className="relative aspect-[4/3] w-full shrink-0 overflow-hidden bg-gray-100">
          <Image
            src={item.coverImageUrl}
            alt={item.title}
            fill
            sizes={GRID_IMAGE_SIZES}
            className="object-cover transition-transform duration-300 group-hover:scale-105"
          />

          {item.hasVideo && (
            <div className="absolute left-1.5 top-1.5 z-10 rounded-full bg-black/60 p-1 backdrop-blur-sm">
              <Play size={12} className="fill-white text-white" />
            </div>
          )}

          <ListingImageCountBadge count={item.imageCount} />

          {hasDiscount && (
            <span className="absolute bottom-1.5 right-1.5 z-10 rounded-md bg-red-500 px-1.5 py-0.5 text-[9px] font-bold text-white shadow">
              {item.discountPercent}%
            </span>
          )}

          {item.promotionBadgeLabel &&
            badgeTone &&
            item.promotionTier !== PROMOTION_TIER.DISCOUNT &&
            item.promotionTier !== PROMOTION_TIER.UPGRADE && (
            <div
              className={`absolute right-1.5 top-1.5 z-10 inline-flex items-center gap-0.5 rounded-md px-1.5 py-0.5 text-[9px] font-bold ${promotionBadgeClassName(badgeTone)}`}
            >
              {item.promotionTier === PROMOTION_TIER.QUICK_SALE && <Zap size={10} />}
              {item.promotionBadgeLabel}
            </div>
          )}
        </div>

        <div className="flex flex-1 flex-col gap-1 p-2">
          <h3 className="line-clamp-2 min-h-[2.25rem] text-xs font-bold leading-tight text-gray-900">
            {item.title}
          </h3>

          <div className="flex min-w-0 items-center gap-1 text-[10px] text-gray-500">
            {item.weightLabel && (
              <span className="inline-flex shrink-0 items-center gap-0.5 font-semibold text-gray-600">
                <Box size={10} className="text-gray-400" />
                {item.weightLabel} {item.weightUnit}
              </span>
            )}
            {item.weightLabel && item.cityName && <span className="text-gray-300">|</span>}
            {item.cityName && (
              <span className="inline-flex min-w-0 items-center gap-0.5 truncate">
                <MapPin size={10} className="shrink-0 text-gray-400" />
                {item.cityName}
              </span>
            )}
          </div>

          {item.processStatusLabel ? (
            <p className={`text-[10px] font-semibold ${processStatusToneClass(item.processStatus)}`}>
              {item.processStatusLabel}
            </p>
          ) : null}

          <div className="mt-auto flex items-end justify-between gap-1 border-t border-gray-100 pt-1.5">
            {showTime ? (
              <span className="text-[9px] text-gray-400">{timeLabel}</span>
            ) : (
              <span />
            )}

            <div className="text-left">
              {item.isNegotiable ? (
                <span className="text-[10px] font-bold text-gray-600">توافقی</span>
              ) : hasDiscount ? (
                <div className="flex flex-col items-end">
                  <span className="text-[9px] text-gray-400 line-through">{item.priceLabel}</span>
                  <span className="text-[10px] font-bold text-red-600">{item.discountedPriceLabel}</span>
                </div>
              ) : (
                <span className="text-[10px] font-bold text-emerald-600">{item.priceLabel}</span>
              )}
            </div>
          </div>
        </div>
      </article>
    </Link>
  );
};

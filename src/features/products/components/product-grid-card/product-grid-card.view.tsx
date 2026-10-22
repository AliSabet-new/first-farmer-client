"use client";

import { MapPin, Scale, TrendingUp, Zap } from "lucide-react";
import { ListingImage } from "@/components/app-image";
import Link from "next/link";
import { useMemo, useState } from "react";

import { ListingExpiredBadge } from "@/features/listings/components/listing-expired-mark.view";
import { ListingImageCountBadge } from "@/features/listing-detail/components/listing-image-count-badge.view";
import { ListingVideoPlayBadge } from "@/features/listing-detail/components/listing-video-play-badge.view";
import {
  getPromotionBadgeTone,
  promotionBadgeClassName,
  PROMOTION_TIER,
} from "@/lib/listing-promotion";
import {
  PRODUCTS_LIST_SCROLL,
  saveListScrollBeforeDetail,
} from "@/lib/list-scroll-session";
import {
  formatRelativeListingTime,
  shouldShowListingTime,
} from "@/features/ads/utils/format-relative-time";
import {
  productProcessStatusBadgeClass,
} from "@/features/products/utils/product-process-status-display";
import { cn } from "@/lib/utils";

import type { ProductGridCardProps } from "@/features/products/components/product-grid-card/types";

const GRID_IMAGE_SIZES = "(max-width: 28rem) 44vw, 10rem";
const BRAND_GREEN = "#009688";

function hoursSince(
  dateString: string | null | undefined,
  now: number,
): number {
  if (!dateString) return Number.POSITIVE_INFINITY;
  const date = new Date(dateString);
  if (Number.isNaN(date.getTime())) return Number.POSITIVE_INFINITY;
  return (now - date.getTime()) / (60 * 60 * 1000);
}

export const ProductGridCard = ({ item }: ProductGridCardProps) => {
  const [now] = useState(() => Date.now());
  const hasDiscount =
    item.discountPercent != null && item.discountedPriceLabel != null;
  const badgeTone = item.promotionBadgeLabel
    ? getPromotionBadgeTone(item.promotionTier)
    : null;
  const displayTime = item.publishedAt;
  const promotionTier = item.promotionTier ?? PROMOTION_TIER.NONE;
  const showUpgradeText = useMemo(() => {
    if (promotionTier !== PROMOTION_TIER.UPGRADE) return false;
    return hoursSince(displayTime, now) <= 6;
  }, [promotionTier, displayTime, now]);
  const showTime = shouldShowListingTime(displayTime);
  const timeLabel = formatRelativeListingTime(displayTime);
  const locationLabel = [item.provinceName, item.cityName]
    .filter(Boolean)
    .join("، ");
  const weightMeta =
    item.weightLabel && item.weightUnit
      ? `${item.weightLabel} ${item.weightUnit}`
      : item.weightLabel ?? null;

  const detailPath = `/products/${item.id}`;

  return (
    <Link
      href={detailPath}
      onClick={() => saveListScrollBeforeDetail(PRODUCTS_LIST_SCROLL, item.id)}
      data-products-list-item={String(item.id)}
      className="group block min-w-0 scroll-mt-36 no-underline"
    >
      <article className="flex h-full flex-col overflow-hidden rounded-lg border border-gray-100 bg-white shadow-sm">
        <div className="relative h-32 w-full shrink-0 overflow-hidden bg-gray-100">
          <ListingImage
            kind="product"
            src={item.coverImageUrl}
            alt={item.title}
            fill
            sizes={GRID_IMAGE_SIZES}
            className="object-cover"
          />

          {item.hasVideo ? (
            <div className="absolute left-1.5 top-1.5 z-10">
              <ListingVideoPlayBadge size="sm" />
            </div>
          ) : null}

          <ListingImageCountBadge
            count={item.imageCount}
            hasVideo={item.hasVideo}
          />

          {item.isListingExpired ? (
            <ListingExpiredBadge className="absolute bottom-1.5 left-1.5" />
          ) : null}

          {item.promotionBadgeLabel &&
            badgeTone &&
            item.promotionTier !== PROMOTION_TIER.DISCOUNT &&
            item.promotionTier !== PROMOTION_TIER.UPGRADE &&
            item.promotionTier !== PROMOTION_TIER.SPECIAL_SALE && (
              <div
                className={`absolute right-2 top-2 z-10 inline-flex items-center gap-0.5 rounded-full px-2 py-0.5 text-[8px] font-bold ${promotionBadgeClassName(badgeTone)}`}
              >
                {item.promotionTier === PROMOTION_TIER.QUICK_SALE && (
                  <Zap size={10} />
                )}
                {item.promotionBadgeLabel}
              </div>
            )}
        </div>

        <div className="flex flex-1 flex-col p-2">
          {item.isNegotiable ? (
            <div
              className="mb-0.5 text-sm font-bold"
              style={{ color: BRAND_GREEN }}
            >
              توافقی
            </div>
          ) : hasDiscount ? (
            <div className="mb-0.5 flex flex-wrap items-center gap-1">
              <span className="text-sm font-bold text-red-600">
                {item.discountedPriceLabel}
              </span>
              <span className="text-[10px] font-normal text-gray-400 line-through">
                {item.priceLabel}
              </span>
              <span className="text-[8px] font-normal text-gray-500">تومان</span>
              {item.discountPercent != null ? (
                <span className="rounded-sm bg-red-600 px-1 text-[8px] font-bold text-white">
                  {item.discountPercent.toLocaleString("fa-IR")}٪
                </span>
              ) : null}
            </div>
          ) : item.priceLabel ? (
            <div
              className="mb-0.5 text-sm font-bold"
              style={{ color: BRAND_GREEN }}
            >
              {item.priceLabel}{" "}
              <span className="text-[8px] font-normal text-gray-500">تومان</span>
            </div>
          ) : null}

          <h3 className="mb-1 line-clamp-2 text-xs font-bold text-gray-800">
            {item.title}
          </h3>

          {weightMeta ? (
            <div className="mb-1 flex items-center gap-1 text-[11px] text-gray-500">
              <Scale size={12} className="shrink-0" />
              <span>{weightMeta}</span>
            </div>
          ) : null}

          <div className="mb-2 flex items-center justify-between gap-1 text-[10px] text-gray-500">
            {locationLabel ? (
              <div className="flex min-w-0 items-center gap-0.5">
                <MapPin size={12} className="shrink-0" />
                <span className="truncate">{locationLabel}</span>
              </div>
            ) : (
              <span />
            )}
            {showUpgradeText ? (
              <span className="inline-flex shrink-0 items-center gap-0.5 font-semibold text-red-600">
                <TrendingUp size={10} className="shrink-0" />
                ارتقاء یافته
              </span>
            ) : showTime && timeLabel ? (
              <span className="shrink-0">{timeLabel}</span>
            ) : null}
          </div>

          {item.processStatusLabel ? (
            <div
              className={cn(
                "mt-auto w-full px-2 py-1 text-center text-[9px] font-bold",
                productProcessStatusBadgeClass({
                  processStatus: item.processStatus,
                  harvestedAt: item.harvestedAt,
                  publishedAt: item.publishedAt,
                  createdAt: item.createdAt,
                  preSaleDays: item.preSaleDays,
                }),
              )}
            >
              {item.processStatusLabel}
            </div>
          ) : null}
        </div>
      </article>
    </Link>
  );
};

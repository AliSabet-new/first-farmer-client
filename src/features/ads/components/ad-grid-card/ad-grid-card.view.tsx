"use client";

import { MapPin, Play, TrendingUp, Zap } from "lucide-react";
import { Image } from "@/components/app-image";
import Link from "next/link";
import { useMemo, useState } from "react";

import { ListingImageCountBadge } from "@/features/listing-detail/components/listing-image-count-badge.view";
import { SellerBadgeChips } from "@/features/listing-detail/components/seller-badge-chips.view";
import {
  getPromotionBadgeTone,
  promotionBadgeClassName,
  PROMOTION_TIER,
} from "@/lib/listing-promotion";
import {
  ADS_LIST_SCROLL,
  saveListScrollBeforeDetail,
} from "@/lib/list-scroll-session";
import {
  formatRelativeListingTime,
  shouldShowListingTime,
} from "@/features/ads/utils/format-relative-time";
import {
  AD_PRICE_INQUIRY_LABEL,
  isAdExpired,
} from "@/features/ads/utils/ad-listing-expiry";

import type { AdGridCardProps } from "@/features/ads/components/ad-grid-card/types";

const GRID_IMAGE_SIZES = "(max-width: 28rem) 44vw, 10rem";

function hoursSince(
  dateString: string | null | undefined,
  now: number,
): number {
  if (!dateString) return Number.POSITIVE_INFINITY;
  const date = new Date(dateString);
  if (Number.isNaN(date.getTime())) return Number.POSITIVE_INFINITY;
  return (now - date.getTime()) / (60 * 60 * 1000);
}

function daysSince(dateString: string | null | undefined, now: number): number {
  if (!dateString) return Number.POSITIVE_INFINITY;
  const date = new Date(dateString);
  if (Number.isNaN(date.getTime())) return Number.POSITIVE_INFINITY;
  return (now - date.getTime()) / (24 * 60 * 60 * 1000);
}

export const AdGridCard = ({ item, priority = false }: AdGridCardProps) => {
  const [now] = useState(() => Date.now());
  const hasDiscount =
    item.discountPercent != null && item.discountedPriceLabel != null;
  const displayTime = item.publishedAt;

  const promotionMeta = useMemo(() => {
    const tier = item.promotionTier ?? PROMOTION_TIER.NONE;
    const specialSaleActive =
      tier !== PROMOTION_TIER.SPECIAL_SALE ||
      Boolean(
        item.promotionUntil && new Date(item.promotionUntil).getTime() > now,
      );

    // Simple upgrade (tier 1): no image badge — only footer "ارتقاء یافته" (≤6h), like avalkeshavarz-4.
    const showUpgradeText =
      tier === PROMOTION_TIER.UPGRADE
        ? hoursSince(displayTime, now) <= 6
        : tier === PROMOTION_TIER.QUICK_SALE
          ? hoursSince(displayTime, now) <= 24
          : false;

    const showUpgradeBadge = (() => {
      if (
        !tier ||
        tier === PROMOTION_TIER.NONE ||
        tier === PROMOTION_TIER.UPGRADE
      )
        return false;
      if (tier === PROMOTION_TIER.DISCOUNT) return false;
      if (tier === PROMOTION_TIER.SPECIAL_SALE && !specialSaleActive)
        return false;
      if (tier === PROMOTION_TIER.QUICK_SALE)
        return daysSince(displayTime, now) <= 6;
      return true;
    })();

    const upgradeBadgeIsGray =
      tier === PROMOTION_TIER.QUICK_SALE &&
      hoursSince(displayTime, now) > 24 &&
      daysSince(displayTime, now) <= 6;

    return { tier, showUpgradeText, showUpgradeBadge, upgradeBadgeIsGray };
  }, [item.promotionTier, item.promotionUntil, displayTime, now]);

  const badgeTone = item.promotionBadgeLabel
    ? getPromotionBadgeTone(promotionMeta.tier)
    : null;
  const showTime = shouldShowListingTime(item.publishedAt);
  const timeLabel = formatRelativeListingTime(item.publishedAt);
  const expired = isAdExpired(item.createdAt, item.publishedAt, new Date(now));

  return (
    <Link
      href={`/ads/${item.id}`}
      onClick={() => saveListScrollBeforeDetail(ADS_LIST_SCROLL, item.id)}
      data-ads-list-item={String(item.id)}
      className="group block min-w-0 scroll-mt-36 no-underline"
    >
      <article className="flex h-full flex-col overflow-hidden rounded-md border border-gray-200 bg-white shadow-sm transition-all duration-200 hover:border-gray-300 hover:shadow-md">
        <div className="relative aspect-[4/3] w-full shrink-0 overflow-hidden bg-gray-100">
          <Image
            src={item.coverImageUrl}
            alt={item.title}
            fill
            sizes={GRID_IMAGE_SIZES}
            aboveFold={priority}
            className="object-cover transition-transform duration-300 group-hover:scale-105"
          />

          {item.hasVideo && (
            <div className="absolute left-1.5 top-1.5 z-10 rounded-full bg-black/60 p-1 backdrop-blur-sm">
              <Play size={12} className="fill-white text-white" />
            </div>
          )}

          <ListingImageCountBadge count={item.imageCount} />

          {hasDiscount && (
            <span className="absolute bottom-1.5 right-1.5 z-10 rounded-md bg-red-500 px-1.5 py-0.5 text-[9px] font-bold text-white shadow tabular-nums">
              {(item.discountPercent ?? 0).toLocaleString("fa-IR")}٪
            </span>
          )}

          {promotionMeta.showUpgradeBadge &&
            item.promotionBadgeLabel &&
            badgeTone && (
              <div
                className={`absolute right-1.5 top-1.5 z-10 inline-flex items-center gap-0.5 rounded-md px-1.5 py-0.5 text-[9px] font-bold ${
                  promotionMeta.upgradeBadgeIsGray
                    ? "bg-gray-200 text-gray-600"
                    : promotionBadgeClassName(badgeTone)
                }`}
              >
                {promotionMeta.tier === PROMOTION_TIER.QUICK_SALE &&
                  !promotionMeta.upgradeBadgeIsGray && <Zap size={10} />}
                {item.promotionBadgeLabel}
              </div>
            )}
        </div>

        <div className="flex flex-1 flex-col gap-1 p-2">
          <h3 className="line-clamp-1  text-xs font-bold leading-tight text-gray-900">
            {item.title}
          </h3>

          {/* <SellerBadgeChips badges={item.sellerBadges} max={2} className="mt-0.5" /> */}

          {item.cityName && (
            <div className="flex items-center gap-1 text-[10px] text-gray-500">
              <MapPin size={10} className="shrink-0 text-gray-400" />
              <span className="truncate">{item.cityName}</span>
            </div>
          )}

          <div className="mt-auto flex items-end justify-between gap-1 border-t border-gray-100 pt-1.5">
            {promotionMeta.showUpgradeText ? (
              <span className="inline-flex items-center gap-0.5 text-[9px] font-semibold text-red-600">
                <TrendingUp size={10} className="shrink-0" />
                ارتقاء یافته
              </span>
            ) : showTime ? (
              <span className="text-[9px] text-gray-400">{timeLabel}</span>
            ) : (
              <span />
            )}

            <div className="text-left">
              {expired ? (
                <span className="text-[10px] font-bold text-gray-600">
                  {AD_PRICE_INQUIRY_LABEL}
                </span>
              ) : item.isShopInquiry ? (
                <span className="text-[10px] font-bold text-gray-600">
                  استعلام
                </span>
              ) : item.isNegotiable ? (
                <span className="text-[10px] font-bold text-gray-600">
                  توافقی
                </span>
              ) : hasDiscount ? (
                <div className="flex flex-col items-end gap-0.5">
                  <span className="inline-flex items-center rounded bg-red-500 px-1 py-0.5 text-[8px] font-bold text-white tabular-nums">
                    {(item.discountPercent ?? 0).toLocaleString("fa-IR")}٪
                  </span>
                  <span className="text-[11px] text-gray-400 line-through tabular-nums">
                    {item.priceLabel}
                  </span>
                  <span className="text-[10px] font-bold text-red-600 tabular-nums">
                    {item.discountedPriceLabel}
                    <span className="mr-0.5 text-[9px] font-medium text-red-600">
                      تومان
                    </span>
                  </span>
                </div>
              ) : item.priceLabel ? (
                <span className="text-[10px] font-bold text-gray-800">
                  {item.priceLabel}
                  <span className="mr-0.5 text-[9px] font-medium text-gray-500">
                    تومان
                  </span>
                </span>
              ) : null}
            </div>
          </div>
        </div>
      </article>
    </Link>
  );
};

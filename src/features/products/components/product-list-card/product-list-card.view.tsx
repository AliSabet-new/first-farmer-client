"use client";

import { Star, TrendingUp, Zap } from "lucide-react";
import { productProcessStatusBadgeClass } from "@/features/products/utils/product-process-status-display";
import { ListingImage } from "@/components/app-image";
import Link from "next/link";
import { Fragment, useMemo, useState } from "react";

import { ListingExpiredBadge } from "@/features/listings/components/listing-expired-mark.view";
import { ListingImageCountBadge } from "@/features/listing-detail/components/listing-image-count-badge.view";
import { ListingVideoPlayBadge } from "@/features/listing-detail/components/listing-video-play-badge.view";
import { SellerBadgeChips } from "@/features/listing-detail/components/seller-badge-chips.view";
import { getPromotionBadgeTone, promotionBadgeClassName, PROMOTION_TIER } from "@/lib/listing-promotion";
import { PRODUCTS_LIST_SCROLL, saveListScrollBeforeDetail } from "@/lib/list-scroll-session";
import {
  formatRelativeListingTime,
  shouldShowListingTime,
} from "@/features/ads/utils/format-relative-time";

import type { ProductListCardProps } from "@/features/products/components/product-list-card/types";

const CARD_IMAGE_SIZE = "h-[133px] w-[133px]";
const CARD_ROW =
  "group flex w-full items-start gap-2.5 bg-white transition-colors hover:bg-gray-50/90 active:bg-gray-50";

function formatProvinceName(province: string | null, displayTime?: string | null) {
  if (!province) return "";
  if (
    displayTime &&
    shouldShowListingTime(displayTime) &&
    province.includes("سیستان وبلوچستان")
  ) {
    return province.replace("سیستان وبلوچستان", "سیستان");
  }
  return province;
}

function hoursSince(dateString: string | null | undefined, now: number): number {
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

function ProductPromotionBadge({
  tier,
  label,
  discountPercent,
  publishedAt,
  promotionUntil,
  isGray,
  now,
}: {
  tier: number;
  label: string;
  discountPercent: number | null;
  publishedAt: string | null;
  promotionUntil: string | null;
  isGray?: boolean;
  now: number;
}) {
  if (tier === PROMOTION_TIER.SPECIAL_SALE) {
    if (!promotionUntil || new Date(promotionUntil).getTime() <= now) return null;
  }

  if (tier === PROMOTION_TIER.DISCOUNT) return null;

  if (tier === PROMOTION_TIER.UPGRADE && hoursSince(publishedAt, now) > 24) return null;

  const tone = getPromotionBadgeTone(tier);
  const baseClass = tone ? promotionBadgeClassName(tone) : "bg-green-100 text-green-700";
  const grayClass = isGray ? "bg-gray-200 text-gray-600" : baseClass;

  return (
    <div className={`inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium ${grayClass}`}>
      {tier === PROMOTION_TIER.UPGRADE && !isGray && <Star size={12} />}
      {tier === PROMOTION_TIER.QUICK_SALE && !isGray && <Zap size={12} className="fill-current" />}
      <span>
        {tier === PROMOTION_TIER.DISCOUNT && discountPercent ? `${discountPercent}% تخفیف` : label}
      </span>
    </div>
  );
}

export const ProductListCard = ({ item }: ProductListCardProps) => {
  const [now] = useState(() => Date.now());
  const displayTime = item.publishedAt || item.createdAt;
  const discountPercent = item.discountPercent ?? 0;
  const hasDiscount = discountPercent > 0 && item.discountedPriceLabel != null;

  const formattedProvince = formatProvinceName(item.provinceName, displayTime);
  const locationLabel = [formattedProvince, item.cityName].filter(Boolean).join("، ");

  const promotionMeta = useMemo(() => {
    const tier = item.promotionTier ?? PROMOTION_TIER.NONE;
    const specialSaleActive =
      tier !== PROMOTION_TIER.SPECIAL_SALE ||
      Boolean(item.promotionUntil && new Date(item.promotionUntil).getTime() > now);

    const showUpgradeText =
      tier === PROMOTION_TIER.UPGRADE && hoursSince(displayTime, now) <= 6;

    const showUpgradeBadge = (() => {
      if (!tier || tier === PROMOTION_TIER.NONE || tier === PROMOTION_TIER.UPGRADE) return false;
      if (tier === PROMOTION_TIER.SPECIAL_SALE && !specialSaleActive) return false;
      if (tier === PROMOTION_TIER.QUICK_SALE) return daysSince(displayTime, now) <= 6;
      return true;
    })();

    const upgradeBadgeIsGray =
      tier === PROMOTION_TIER.QUICK_SALE &&
      hoursSince(displayTime, now) > 24 &&
      daysSince(displayTime, now) <= 6;

    return { tier, showUpgradeText, showUpgradeBadge, upgradeBadgeIsGray, specialSaleActive };
  }, [item.promotionTier, item.promotionUntil, displayTime, now]);

  return (
    <Link
      href={`/products/${item.id}`}
      onClick={() => saveListScrollBeforeDetail(PRODUCTS_LIST_SCROLL, item.id)}
      data-products-list-item={String(item.id)}
      className="block w-full scroll-mt-36 no-underline"
    >
      <div dir="rtl" className={CARD_ROW}>
        <div className="flex min-w-0 flex-1 items-start gap-1.5 p-3">
          <div className="flex min-w-0 flex-1 flex-col justify-start gap-1">
            <h3 className="line-clamp-2 min-w-0 text-right text-[13px] font-bold leading-snug text-gray-900">
              {item.title}
            </h3>

            {/* <SellerBadgeChips badges={item.sellerBadges} max={2} /> */}

            {/* weight | unit | process status badge */}
            {(item.weightLabel || item.weightUnit || item.processStatusLabel) && (
              <div className="flex min-w-0 flex-wrap items-center gap-x-1 text-[11px] leading-snug text-gray-600">
                {(item.weightLabel || item.weightUnit) && (
                  <span>
                    {item.weightLabel} {item.weightUnit}
                  </span>
                )}
                {(item.weightLabel || item.weightUnit) && item.processStatusLabel && (
                  <span className="text-gray-300">|</span>
                )}
                {item.processStatusLabel && (
                  <span
                    className={`rounded-full px-1.5 py-0.5 text-[10px] font-semibold ${productProcessStatusBadgeClass({
                      processStatus: item.processStatus,
                      harvestedAt: item.harvestedAt,
                      publishedAt: item.publishedAt,
                      createdAt: item.createdAt,
                      preSaleDays: item.preSaleDays,
                    })}`}
                  >
                    {item.processStatusLabel}
                  </span>
                )}
              </div>
            )}

            {/* location . time / upgrade */}
            {(locationLabel ||
              promotionMeta.showUpgradeText ||
              (displayTime && shouldShowListingTime(displayTime))) && (
              <div className="flex min-w-0 flex-wrap items-center gap-x-1 text-[11px] leading-snug text-gray-500">
                {locationLabel && <span className="truncate">{locationLabel}</span>}
                {locationLabel &&
                  (promotionMeta.showUpgradeText ||
                    (displayTime && shouldShowListingTime(displayTime))) && (
                    <span className="text-gray-300">.</span>
                  )}
                {promotionMeta.showUpgradeText ? (
                  <span className="inline-flex items-center gap-0.5 font-semibold text-red-600">
                    <TrendingUp size={11} className="shrink-0" />
                    ارتقاء یافته
                  </span>
                ) : displayTime && shouldShowListingTime(displayTime) ? (
                  <span>{formatRelativeListingTime(displayTime)}</span>
                ) : null}
              </div>
            )}

            {/* price */}
            <div className="text-right">
              {!item.isNegotiable && item.priceLabel ? (
                hasDiscount ? (
                  <div className="flex flex-wrap items-center justify-start gap-1.5">
                    <span className="inline-flex items-center rounded-md bg-red-500 px-1.5 py-0.5 text-[11px] font-bold text-white tabular-nums">
                      {discountPercent.toLocaleString("fa-IR")}٪
                    </span>
                    <span className="text-[13px] font-normal text-gray-400 line-through tabular-nums">
                      {item.priceLabel}
                    </span>
                    <span className="text-[15px] font-bold leading-tight text-red-600 tabular-nums">
                      {item.discountedPriceLabel}
                      <span className="mr-1 text-xs font-medium text-gray-500">
                        تومان
                      </span>
                    </span>
                  </div>
                ) : (
                  <p className="text-[15px] font-bold leading-tight text-emerald-600">
                    {item.priceLabel}
                    <span className="mr-1 text-xs font-medium text-gray-400">تومان</span>
                  </p>
                )
              ) : (
                <p className="text-[15px] font-bold leading-tight text-gray-400">توافقی</p>
              )}
            </div>
          </div>
        </div>

        <div className="flex shrink-0 items-end gap-0.5">
          <div className={`relative ${CARD_IMAGE_SIZE} overflow-hidden bg-gray-100`}>
            <ListingImage
              kind="product"
              src={item.coverImageUrl}
              alt={item.title}
              width={133}
              height={133}
              className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
            />

            {item.hasVideo ? (
              <div className="absolute left-1.5 top-1.5 z-10">
                <ListingVideoPlayBadge size="sm" />
              </div>
            ) : null}

            <ListingImageCountBadge count={item.imageCount} />

            {item.isListingExpired ? (
              <ListingExpiredBadge className="absolute bottom-1.5 left-1.5" />
            ) : null}

            {promotionMeta.showUpgradeBadge && item.promotionBadgeLabel && (
              <div className="absolute right-1.5 top-1.5 z-10">
                <ProductPromotionBadge
                  tier={promotionMeta.tier}
                  label={item.promotionBadgeLabel}
                  discountPercent={item.discountPercent}
                  publishedAt={item.publishedAt}
                  promotionUntil={item.promotionUntil}
                  isGray={promotionMeta.upgradeBadgeIsGray}
                  now={now}
                />
              </div>
            )}

            {hasDiscount && (
              <span className="absolute bottom-1.5 right-1.5 rounded bg-red-500 px-1 py-0.5 text-[9px] font-bold text-white tabular-nums">
                {discountPercent.toLocaleString("fa-IR")}٪
              </span>
            )}
          </div>
        </div>
      </div>
    </Link>
  );
};

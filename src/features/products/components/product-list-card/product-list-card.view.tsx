"use client";

import { Box, Clock, MapPin, Play, Star, Zap } from "lucide-react";
import { Image } from "@/components/app-image";
import Link from "next/link";
import { Fragment, useMemo, type ReactNode } from "react";

import { ListingImageCountBadge } from "@/features/listing-detail/components/listing-image-count-badge.view";
import { getPromotionBadgeTone, promotionBadgeClassName, PROMOTION_TIER } from "@/lib/listing-promotion";
import { PRODUCTS_LIST_SCROLL, saveListScrollBeforeDetail } from "@/lib/list-scroll-session";
import {
  formatRelativeListingTime,
  shouldShowListingTime,
} from "@/features/ads/utils/format-relative-time";
import { processStatusToneClass } from "@/features/products/utils/process-status";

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

function hoursSince(dateString: string | null | undefined): number {
  if (!dateString) return Number.POSITIVE_INFINITY;
  const date = new Date(dateString);
  if (Number.isNaN(date.getTime())) return Number.POSITIVE_INFINITY;
  return (Date.now() - date.getTime()) / (60 * 60 * 1000);
}

function daysSince(dateString: string | null | undefined): number {
  if (!dateString) return Number.POSITIVE_INFINITY;
  const date = new Date(dateString);
  if (Number.isNaN(date.getTime())) return Number.POSITIVE_INFINITY;
  return (Date.now() - date.getTime()) / (24 * 60 * 60 * 1000);
}

function ProductPromotionBadge({
  tier,
  label,
  discountPercent,
  publishedAt,
  promotionUntil,
  isGray,
}: {
  tier: number;
  label: string;
  discountPercent: number | null;
  publishedAt: string | null;
  promotionUntil: string | null;
  isGray?: boolean;
}) {
  if (tier === PROMOTION_TIER.SPECIAL_SALE) {
    if (!promotionUntil || new Date(promotionUntil).getTime() <= Date.now()) return null;
  }

  if (tier === PROMOTION_TIER.DISCOUNT) return null;

  if (tier === PROMOTION_TIER.UPGRADE && hoursSince(publishedAt) > 24) return null;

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
  const displayTime = item.publishedAt || item.createdAt;
  const discountPercent = item.discountPercent ?? 0;
  const hasDiscount = discountPercent > 0 && item.discountedPriceLabel != null;

  const formattedProvince = formatProvinceName(item.provinceName, displayTime);
  const locationLabel = [formattedProvince, item.cityName].filter(Boolean).join("، ");

  const promotionMeta = useMemo(() => {
    const tier = item.promotionTier ?? PROMOTION_TIER.NONE;
    const specialSaleActive =
      tier !== PROMOTION_TIER.SPECIAL_SALE ||
      Boolean(item.promotionUntil && new Date(item.promotionUntil).getTime() > Date.now());

    const showUpgradeText =
      tier === PROMOTION_TIER.UPGRADE
        ? hoursSince(displayTime) <= 6
        : tier === PROMOTION_TIER.QUICK_SALE
          ? hoursSince(displayTime) <= 24
          : false;

    const showUpgradeBadge = (() => {
      if (!tier || tier === PROMOTION_TIER.NONE || tier === PROMOTION_TIER.UPGRADE) return false;
      if (tier === PROMOTION_TIER.SPECIAL_SALE && !specialSaleActive) return false;
      if (tier === PROMOTION_TIER.QUICK_SALE) return daysSince(displayTime) <= 6;
      return true;
    })();

    const upgradeBadgeIsGray =
      tier === PROMOTION_TIER.QUICK_SALE && hoursSince(displayTime) > 24 && daysSince(displayTime) <= 6;

    return { tier, showUpgradeText, showUpgradeBadge, upgradeBadgeIsGray, specialSaleActive };
  }, [item.promotionTier, item.promotionUntil, displayTime]);

  const footerItems: ReactNode[] = [];

  if (promotionMeta.showUpgradeText) {
    footerItems.push(
      <span
        key="upgrade"
        className="inline-flex items-center gap-1 text-[11px] font-semibold leading-snug text-red-600"
      >
        <span aria-hidden className="text-[10px]">
          ↑
        </span>
        ارتقاء یافته
      </span>,
    );
  } else if (displayTime && shouldShowListingTime(displayTime)) {
    footerItems.push(
      <span
        key="time"
        className="inline-flex items-center gap-1 text-[11px] leading-snug text-gray-500"
      >
        <Clock size={11} className="shrink-0" />
        {formatRelativeListingTime(displayTime)}
      </span>,
    );
  }

  if (item.weightLabel && item.weightUnit) {
    footerItems.push(
      <span
        key="weight"
        className="inline-flex items-center gap-1 text-[11px] font-semibold leading-snug text-emerald-600"
      >
        <Box size={11} className="shrink-0" />
        {item.weightLabel} {item.weightUnit}
      </span>,
    );
  }

  if (item.processStatusLabel) {
    footerItems.push(
      <span
        key="process-status"
        className={`inline-flex items-center text-[11px] font-semibold leading-snug ${processStatusToneClass(item.processStatus)}`}
      >
        {item.processStatusLabel}
      </span>,
    );
  }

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

            <div className="text-right">
              {!item.isNegotiable && item.priceLabel ? (
                hasDiscount ? (
                  <p className="text-[15px] font-bold leading-tight text-rose-600">
                    <span className="ml-1 text-xs font-normal text-gray-400 line-through">
                      {item.priceLabel}
                    </span>
                    {item.discountedPriceLabel}
                    <span className="mr-1 text-xs font-medium text-gray-400">تومان</span>
                  </p>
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

            <div className="flex min-h-0 flex-col gap-0.5 overflow-hidden">
              {locationLabel && (
                <div className="flex min-w-0 items-center gap-1 text-xs leading-snug text-gray-500">
                  <MapPin size={11} className="shrink-0" />
                  <span className="truncate">{locationLabel}</span>
                </div>
              )}
              {footerItems.length > 0 && (
                <div className="flex min-w-0 flex-wrap items-center gap-x-1.5 gap-y-0">
                  {footerItems.map((footerItem, index) => (
                    <Fragment key={index}>
                      {index > 0 && <span className="text-[10px] text-gray-300">|</span>}
                      {footerItem}
                    </Fragment>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="flex shrink-0 items-end gap-0.5">
          <div className={`relative ${CARD_IMAGE_SIZE} overflow-hidden bg-gray-100`}>
            <Image
              src={item.coverImageUrl}
              alt={item.title}
              width={133}
              height={133}
              className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
            />

            {item.hasVideo && (
              <div className="absolute left-1.5 top-1.5 rounded-full bg-black/60 p-1">
                <Play size={12} className="fill-white text-white" />
              </div>
            )}

            <ListingImageCountBadge count={item.imageCount} />

            {promotionMeta.showUpgradeBadge && item.promotionBadgeLabel && (
              <div className="absolute right-1.5 top-1.5 z-10">
                <ProductPromotionBadge
                  tier={promotionMeta.tier}
                  label={item.promotionBadgeLabel}
                  discountPercent={item.discountPercent}
                  publishedAt={item.publishedAt}
                  promotionUntil={item.promotionUntil}
                  isGray={promotionMeta.upgradeBadgeIsGray}
                />
              </div>
            )}

            {hasDiscount && (
              <span className="absolute bottom-1.5 right-1.5 rounded bg-rose-500 px-1 py-0.5 text-[9px] font-bold text-white">
                {discountPercent}%
              </span>
            )}
          </div>
        </div>
      </div>
    </Link>
  );
};

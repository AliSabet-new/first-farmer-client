"use client";

import { Fragment, type ReactNode } from "react";
import { MapPin, Play, Zap } from "lucide-react";
import { Image } from "@/components/app-image";
import Link from "next/link";

import { ListingImageCountBadge } from "@/features/listing-detail/components/listing-image-count-badge.view";
import { SellerBadgeChips } from "@/features/listing-detail/components/seller-badge-chips.view";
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
import { processStatusToneClass } from "@/features/products/utils/process-status";

import type { ProductGridCardProps } from "@/features/products/components/product-grid-card/types";

const GRID_IMAGE_SIZES = "(max-width: 28rem) 44vw, 10rem";

export const ProductGridCard = ({ item }: ProductGridCardProps) => {
  const hasDiscount =
    item.discountPercent != null && item.discountedPriceLabel != null;
  const badgeTone = item.promotionBadgeLabel
    ? getPromotionBadgeTone(item.promotionTier)
    : null;
  const showTime = shouldShowListingTime(item.publishedAt);
  const timeLabel = formatRelativeListingTime(item.publishedAt);
  const locationLabel = [item.provinceName, item.cityName]
    .filter(Boolean)
    .join("، ");
  const weightMeta =
    item.weightLabel && item.weightUnit
      ? `${item.weightLabel} ${item.weightUnit}`
      : null;
  const metaParts = [
    weightMeta
      ? {
          key: "weight",
          node: (
            <span className="font-semibold text-gray-700">{weightMeta}</span>
          ),
        }
      : null,
    item.processStatusLabel
      ? {
          key: "process",
          node: (
            <span
              className={`font-semibold ${processStatusToneClass(item.processStatus)}`}
            >
              {item.processStatusLabel}
            </span>
          ),
        }
      : null,
  ].filter(Boolean) as Array<{ key: string; node: ReactNode }>;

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
                {item.promotionTier === PROMOTION_TIER.QUICK_SALE && (
                  <Zap size={10} />
                )}
                {item.promotionBadgeLabel}
              </div>
            )}
        </div>

        <div className="flex flex-1 flex-col gap-1 p-2">
          <h3 className="line-clamp-1  text-xs font-bold leading-tight text-gray-900">
            {item.title}
          </h3>

          {/* <SellerBadgeChips badges={item.sellerBadges} max={2} className="mt-0.5" /> */}

          {metaParts.length > 0 ? (
            <div className="flex min-w-0 flex-wrap items-center gap-x-1.5 text-[10px]">
              {metaParts.map((part, index) => (
                <Fragment key={part.key}>
                  {index > 0 ? <span className="text-gray-300">|</span> : null}
                  {part.node}
                </Fragment>
              ))}
            </div>
          ) : null}

          {locationLabel ? (
            <div className="flex min-w-0 items-center gap-0.5 text-[10px] text-gray-500">
              <MapPin size={10} className="shrink-0 text-gray-400" />
              <span className="truncate">{locationLabel}</span>
            </div>
          ) : null}

          {showTime && timeLabel ? (
            <p className="text-[9px] text-gray-400">{timeLabel}</p>
          ) : null}

          <div className="mt-auto border-t border-gray-100 pt-1.5 text-left">
            {item.isNegotiable ? (
              <span className="text-[10px] font-bold text-gray-600">
                توافقی
              </span>
            ) : hasDiscount ? (
              <div className="flex flex-col items-end">
                <span className="text-[9px] text-gray-400 line-through">
                  {item.priceLabel}
                </span>
                <span className="text-[10px] font-bold text-gray-800">
                  {item.discountedPriceLabel}
                  <span className="mr-0.5 text-[9px] font-medium text-gray-500">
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
      </article>
    </Link>
  );
};

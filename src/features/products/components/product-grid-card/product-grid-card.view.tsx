"use client";

import { Heart, MapPin, Scale, Zap } from "lucide-react";
import { Image } from "@/components/app-image";
import Link from "next/link";
import type { MouseEvent } from "react";

import { ListingImageCountBadge } from "@/features/listing-detail/components/listing-image-count-badge.view";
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
  processStatusBadgeClass,
} from "@/features/products/utils/process-status";
import { useSavedItem } from "@/features/saved-items/api/use-saved-item.api";
import { cn } from "@/lib/utils";

import type { ProductGridCardProps } from "@/features/products/components/product-grid-card/types";

const GRID_IMAGE_SIZES = "(max-width: 28rem) 44vw, 10rem";
const BRAND_GREEN = "#009688";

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
      : item.weightLabel ?? null;

  const detailPath = `/products/${item.id}`;
  const { isSaved, isPending, toggle } = useSavedItem(
    "OWNER_PRODUCT",
    item.id,
    detailPath,
  );

  const onToggleSave = (event: MouseEvent<HTMLButtonElement>) => {
    event.preventDefault();
    event.stopPropagation();
    toggle();
  };

  return (
    <Link
      href={detailPath}
      onClick={() => saveListScrollBeforeDetail(PRODUCTS_LIST_SCROLL, item.id)}
      data-products-list-item={String(item.id)}
      className="group block min-w-0 scroll-mt-36 no-underline"
    >
      <article className="flex h-full flex-col overflow-hidden rounded-lg border border-gray-100 bg-white shadow-sm">
        <div className="relative h-32 w-full shrink-0 overflow-hidden bg-gray-100">
          <Image
            src={item.coverImageUrl}
            alt={item.title}
            fill
            sizes={GRID_IMAGE_SIZES}
            className="object-cover"
          />

          <button
            type="button"
            onClick={onToggleSave}
            disabled={isPending}
            aria-label={isSaved ? "حذف از ذخیره‌ها" : "ذخیره"}
            className="absolute left-2 top-2 z-10 rounded-full bg-white/80 p-1.5 shadow-sm transition active:scale-95 disabled:opacity-60"
          >
            <Heart
              size={14}
              className={cn(
                isSaved ? "fill-red-600 text-red-600" : "text-gray-400",
              )}
              strokeWidth={2}
            />
          </button>

          <ListingImageCountBadge
            count={item.imageCount}
            hasVideo={item.hasVideo}
          />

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
              <span className="text-[8px] font-normal text-gray-400 line-through">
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
            {showTime && timeLabel ? (
              <span className="shrink-0">{timeLabel}</span>
            ) : null}
          </div>

          {item.processStatusLabel ? (
            <div
              className={cn(
                "mt-auto w-full px-2 py-1 text-center text-[9px] font-bold",
                processStatusBadgeClass(item.processStatus),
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

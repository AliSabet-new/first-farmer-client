"use client";

import { Heart, MapPin, Play, TrendingUp } from "lucide-react";
import { Image } from "@/components/app-image";
import Link from "next/link";
import { useMemo, useState, type MouseEvent } from "react";

import { ListingImageCountBadge } from "@/features/listing-detail/components/listing-image-count-badge.view";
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
import { getAdsListingTypeStyle } from "@/features/ads/utils/ads-listing-type.utils";
import { PROMOTION_TIER } from "@/lib/listing-promotion";
import { useSavedItem } from "@/features/saved-items/api/use-saved-item.api";
import { cn } from "@/lib/utils";

import type { AdListCardProps } from "@/features/ads/components/ad-list-card/types";

const LIST_IMAGE_SIZES = "(max-width: 28rem) 33vw, 8rem";

function hoursSince(
  dateString: string | null | undefined,
  now: number,
): number {
  if (!dateString) return Number.POSITIVE_INFINITY;
  const date = new Date(dateString);
  if (Number.isNaN(date.getTime())) return Number.POSITIVE_INFINITY;
  return (now - date.getTime()) / (60 * 60 * 1000);
}

export const AdListCard = ({ item, priority = false }: AdListCardProps) => {
  const [now] = useState(() => Date.now());
  const hasDiscount =
    item.discountPercent != null && item.discountedPriceLabel != null;
  const locationLabel = [item.cityName, item.provinceName]
    .filter(Boolean)
    .join("، ");
  const displayTime = item.publishedAt;
  const showTime = shouldShowListingTime(displayTime);
  const timeLabel = formatRelativeListingTime(displayTime);
  const listingStyle = getAdsListingTypeStyle(item.listingType);
  const ListingIcon = listingStyle.icon;
  const promotionTier = item.promotionTier ?? PROMOTION_TIER.NONE;
  const showUpgradeText = useMemo(() => {
    if (promotionTier !== PROMOTION_TIER.UPGRADE) return false;
    return hoursSince(displayTime, now) <= 6;
  }, [promotionTier, displayTime, now]);
  const detailPath = `/ads/${item.id}`;

  const { isSaved, isPending, toggle } = useSavedItem(
    "CLASSIFIED",
    item.id,
    detailPath,
  );

  const onToggleSave = (event: MouseEvent<HTMLButtonElement>) => {
    event.preventDefault();
    event.stopPropagation();
    toggle();
  };

  const expired = isAdExpired(item.createdAt, item.publishedAt, new Date(now));
  const priceNode = expired ? (
    <p className="text-base font-bold text-primary">{AD_PRICE_INQUIRY_LABEL}</p>
  ) : item.isShopInquiry ? (
    <p className="text-base font-bold text-primary">تماس بگیرید</p>
  ) : item.isNegotiable ? (
    <p className="text-base font-bold text-primary">توافقی</p>
  ) : hasDiscount ? (
    <div className="flex flex-wrap items-center gap-1.5">
      <span className="inline-flex items-center rounded-md bg-red-500 px-1.5 py-0.5 text-[11px] font-bold text-white tabular-nums">
        {(item.discountPercent ?? 0).toLocaleString("fa-IR")}٪
      </span>
      <span className="text-[12px] text-muted-foreground line-through tabular-nums">
        {item.priceLabel}
      </span>
      <span className="text-base font-bold text-red-600 tabular-nums">
        {item.discountedPriceLabel}
        <span className="mr-0.5 text-[10px] font-normal text-gray-500">
          تومان
        </span>
      </span>
    </div>
  ) : item.priceLabel ? (
    <p className="text-base font-bold text-primary">
      {item.priceLabel}
      <span className="mr-0.5 text-[10px] font-normal text-muted-foreground">
        تومان
      </span>
    </p>
  ) : null;

  return (
    <Link
      href={detailPath}
      onClick={() => saveListScrollBeforeDetail(ADS_LIST_SCROLL, item.id)}
      data-ads-list-item={String(item.id)}
      className="group block scroll-mt-36 no-underline"
    >
      <article className="flex h-32 overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm transition hover:border-gray-200 hover:shadow-md">
        <div className="relative w-1/3 shrink-0">
          <Image
            src={item.coverImageUrl}
            alt={item.title}
            fill
            sizes={LIST_IMAGE_SIZES}
            aboveFold={priority}
            className="object-cover"
          />

          {item.hasVideo ? (
            <div className="absolute inset-0 flex items-center justify-center bg-black/15">
              <span className="flex size-10 items-center justify-center rounded-full bg-black/50">
                <Play size={22} className="fill-white text-white" />
              </span>
            </div>
          ) : null}

          <ListingImageCountBadge
            count={item.imageCount}
            className="bottom-2 right-2 left-auto"
          />
        </div>

        <div className="flex min-w-0 flex-1">
          <div className="flex min-w-0 flex-1 flex-col justify-center p-2">
            <h4 className="mb-1 line-clamp-2 text-sm font-bold leading-snug text-gray-900">
              {item.title}
            </h4>

            {priceNode}

            <div className="mt-auto space-y-0.5">
              {locationLabel ? (
                <div className="flex items-center gap-1 text-[10px] text-gray-500">
                  <MapPin size={12} className="shrink-0" />
                  <span className="truncate">{locationLabel}</span>
                </div>
              ) : null}
              {showUpgradeText ? (
                <div className="text-left text-[10px] font-semibold text-red-600">
                  <span className="inline-flex items-center gap-0.5">
                    <TrendingUp size={10} className="shrink-0" />
                    ارتقاء یافته
                  </span>
                </div>
              ) : showTime && timeLabel ? (
                <div className="text-left text-[10px] text-gray-500">
                  {timeLabel}
                </div>
              ) : null}
            </div>
          </div>

          <div
            className={cn(
              "flex w-14 shrink-0 flex-col items-center justify-center gap-1 border-r border-gray-100 p-1.5",
              listingStyle.bgClass,
            )}
          >
            <ListingIcon
              size={18}
              className={cn("shrink-0", listingStyle.textClass)}
            />
            <span
              className={cn(
                "text-center text-[9px] font-bold leading-tight",
                listingStyle.textClass,
              )}
            >
              {listingStyle.label}
            </span>

            {item.promotionIsQuickSale || promotionTier === PROMOTION_TIER.QUICK_SALE ? (
              <span className="mt-0.5 rounded bg-red-500 px-1.5 py-0.5 text-[8px] font-bold text-white">
                فوری
              </span>
            ) : null}

            <button
              type="button"
              onClick={onToggleSave}
              disabled={isPending}
              className={cn(
                "mt-1 flex w-full flex-col items-center gap-0.5 border-t pt-1",
                listingStyle.borderClass,
              )}
              aria-label={isSaved ? "حذف از علاقه‌مندی‌ها" : "افزودن به علاقه‌مندی‌ها"}
            >
              <Heart
                size={16}
                className={cn(
                  listingStyle.textClass,
                  isSaved && "fill-current",
                )}
              />
              <span
                className={cn(
                  "text-center text-[8px] font-bold leading-tight",
                  listingStyle.textClass,
                )}
              >
                علاقه‌مندی
              </span>
            </button>
          </div>
        </div>
      </article>
    </Link>
  );
};

"use client";

import { MapPin, Play, Scale, Zap } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

import {
  getPromotionBadgeTone,
  promotionBadgeClassName,
  PROMOTION_TIER,
} from "@/lib/listing-promotion";
import { cn } from "@/lib/utils";
import { processStatusToneClass } from "@/features/products/utils/process-status";

import type { OwnerProductCardProps } from "@/features/home/components/landing-owner-products/components/owner-product-card/types";

const OWNER_PRODUCT_IMAGE_SIZES = "(max-width: 28rem) 82vw, 22rem";

export const OwnerProductCard = ({
  item,
  priority = false,
}: OwnerProductCardProps) => {
  const hasDiscount =
    item.discountPercent != null && item.discountedPriceLabel != null;
  const badgeTone = item.promotionBadgeLabel
    ? getPromotionBadgeTone(item.promotionTier)
    : null;
  const weightText =
    item.weightLabel && item.weightUnit
      ? `${item.weightLabel} ${item.weightUnit}`
      : null;

  return (
    <Link
      href={`/products/${item.id}`}
      className="group flex h-full flex-col overflow-hidden rounded-xl bg-card ring-1 ring-border/60 transition duration-200 hover:-translate-y-0.5 hover:ring-primary/30 hover:shadow-[0_16px_32px_-20px_rgba(0,140,69,0.55)]"
    >
      <div className="relative aspect-[2.25/1] overflow-hidden bg-muted">
        <Image
          src={item.coverImageUrl}
          alt={item.title}
          fill
          sizes={OWNER_PRODUCT_IMAGE_SIZES}
          priority={priority}
          className="object-cover transition duration-500 group-hover:scale-[1.04]"
        />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-10 bg-linear-to-t from-black/25 to-transparent" />

        {item.hasVideo ? (
          <span className="absolute start-2 top-2 z-10 flex size-6 items-center justify-center rounded-md bg-black/55 backdrop-blur-sm">
            <Play size={11} className="fill-white text-white" />
          </span>
        ) : null}

        {hasDiscount ? (
          <span className="absolute end-2 top-2 z-10 rounded-md bg-rose-500 px-1.5 py-0.5 text-[10px] font-bold text-white shadow-sm">
            {item.discountPercent}%
          </span>
        ) : null}

        {item.promotionBadgeLabel &&
        badgeTone &&
        item.promotionTier !== PROMOTION_TIER.DISCOUNT ? (
          <span
            className={cn(
              "absolute start-2 top-2 z-10 inline-flex items-center gap-0.5 rounded-md px-1.5 py-0.5 text-[9px] font-bold shadow-sm",
              item.hasVideo && "top-9",
              promotionBadgeClassName(badgeTone),
            )}
          >
            {item.promotionTier === PROMOTION_TIER.QUICK_SALE ? (
              <Zap size={10} />
            ) : null}
            {item.promotionBadgeLabel}
          </span>
        ) : null}
      </div>

      <div className="flex flex-col gap-1.5 px-3 py-2.5 text-right">
        <h3 className="line-clamp-1 text-[13px] font-bold leading-tight text-foreground">
          {item.title}
        </h3>

        <div className="flex flex-wrap items-center gap-x-3 gap-y-0.5 text-[11px] text-muted-foreground">
          {item.cityName ? (
            <span className="inline-flex max-w-full items-center gap-1 truncate">
              <MapPin size={12} className="shrink-0 text-primary/70" />
              <span className="truncate">{item.cityName}</span>
            </span>
          ) : null}

          {weightText ? (
            <span className="inline-flex items-center gap-1 truncate">
              <Scale size={12} className="shrink-0 text-primary/70" />
              <span className="truncate tabular-nums" dir="rtl">
                {weightText}
              </span>
            </span>
          ) : null}

          {item.processStatusLabel ? (
            <span
              className={cn(
                "inline-flex items-center truncate font-semibold",
                processStatusToneClass(item.processStatus),
              )}
            >
              {item.processStatusLabel}
            </span>
          ) : null}
        </div>

        <div className="flex items-end justify-between gap-2 border-t border-border/50 pt-2">
          <div className="min-w-0">
            {item.isNegotiable ? (
              <span className="text-[13px] font-bold text-foreground">توافقی</span>
            ) : hasDiscount ? (
              <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
                <span className="text-[14px] font-extrabold text-rose-600 tabular-nums">
                  {item.discountedPriceLabel}
                  <span className="ms-1 text-[10px] font-medium text-muted-foreground">
                    تومان
                  </span>
                </span>
                <span className="text-[11px] text-muted-foreground line-through tabular-nums">
                  {item.priceLabel}
                </span>
              </div>
            ) : (
              <span className="text-[14px] font-extrabold text-primary tabular-nums">
                {item.priceLabel}
                <span className="ms-1 text-[10px] font-medium text-muted-foreground">
                  تومان
                </span>
              </span>
            )}
          </div>
        </div>
      </div>
    </Link>
  );
};

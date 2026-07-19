"use client";

import { ChevronLeft, Play, Zap } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

import {
  getPromotionBadgeTone,
  promotionBadgeClassName,
  PROMOTION_TIER,
} from "@/lib/listing-promotion";
import {
  formatRelativeItemTime,
  shouldShowRelativeItemTime,
} from "@/lib/format-relative-time";
import { cn } from "@/lib/utils";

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
  const timeLabel = shouldShowRelativeItemTime(item.publishedAt)
    ? formatRelativeItemTime(item.publishedAt)
    : null;

  return (
    <Link
      href={`/products/${item.id}`}
      className="group flex h-full flex-col overflow-hidden rounded-2xl bg-white shadow-[0_6px_20px_-10px_rgba(15,23,42,0.28)] ring-1 ring-black/5 transition duration-200 active:scale-[0.99]"
    >
      <div className="relative aspect-[2.35/1] overflow-hidden bg-muted">
        <Image
          src={item.coverImageUrl}
          alt={item.title}
          fill
          sizes={OWNER_PRODUCT_IMAGE_SIZES}
          loading={priority ? "eager" : "lazy"}
          className="object-cover transition duration-500 group-hover:scale-[1.03]"
        />

        {item.hasVideo ? (
          <span className="absolute inset-s-2 top-1.5 z-10 flex size-5 items-center justify-center rounded-md bg-black/55 backdrop-blur-sm">
            <Play size={10} className="fill-white text-white" />
          </span>
        ) : null}

        {hasDiscount ? (
          <span className="absolute inset-e-2 top-1.5 z-10 rounded-md bg-rose-500 px-1.5 py-0.5 text-[10px] font-bold text-white shadow-sm">
            {item.discountPercent}%
          </span>
        ) : null}

        {item.promotionBadgeLabel &&
        badgeTone &&
        item.promotionTier !== PROMOTION_TIER.DISCOUNT ? (
          <span
            className={cn(
              "absolute inset-s-2 top-1.5 z-10 inline-flex items-center gap-0.5 rounded-md px-1.5 py-0.5 text-[9px] font-bold shadow-sm",
              item.hasVideo && "top-8",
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

      <div
        className="flex flex-1 flex-col gap-1.5 px-2.5 py-2 text-right"
        dir="rtl"
      >
        <div className="flex items-start gap-1.5">
          <span className="relative mt-0.5 flex size-9 shrink-0 items-center justify-center overflow-hidden rounded-md">
            <Image
              src="/icons/product-icon.webp"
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

        {(item.processStatusLabel || weightText) && (
          <div className="flex items-center justify-between gap-2">
            {item.processStatusLabel ? (
              <span className="inline-flex shrink-0 items-center rounded-md bg-[#d1d1d1] px-1.5 py-0.5 text-[9px] font-medium text-muted-foreground">
                {item.processStatusLabel}
              </span>
            ) : (
              <span />
            )}

            {weightText ? (
              <span
                className="truncate text-[10px] font-bold text-foreground tabular-nums"
                dir="rtl"
              >
                موجودی: {weightText}
              </span>
            ) : null}
          </div>
        )}

        <div className="mt-auto flex items-center justify-between gap-2 border-t border-border/60 pt-1.5">
          <div className="min-w-0">
            {item.isNegotiable ? (
              <span className="text-[11px] font-bold text-foreground">
                توافقی
              </span>
            ) : hasDiscount ? (
              <div className="flex flex-wrap items-baseline gap-x-1.5 gap-y-0.5">
                <span
                  className="text-[12px] font-extrabold text-rose-600 tabular-nums"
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
            ) : (
              <span
                className="text-[12px] font-extrabold text-primary tabular-nums"
                dir="ltr"
              >
                {item.priceLabel}
                <span className="ms-0.5 text-[9px] font-medium text-muted-foreground">
                  تومان
                </span>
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

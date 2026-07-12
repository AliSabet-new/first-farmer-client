"use client";

import { MapPin, Play, Zap } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

import {
  getPromotionBadgeTone,
  promotionBadgeClassName,
  PROMOTION_TIER,
} from "@/lib/listing-promotion";
import { cn } from "@/lib/utils";

import type { OwnerProductCardProps } from "@/features/home/components/landing-owner-products/components/owner-product-card/types";

const OWNER_PRODUCT_IMAGE_SIZES = "(max-width: 28rem) 58vw, 16rem";

export const OwnerProductCard = ({ item, priority = false }: OwnerProductCardProps) => {
  const hasDiscount =
    item.discountPercent != null && item.discountedPriceLabel != null;
  const badgeTone = item.promotionBadgeLabel
    ? getPromotionBadgeTone(item.promotionTier)
    : null;

  return (
    <Link
      href={`/products/${item.id}`}
      className="group flex h-full flex-col overflow-hidden rounded-2xl bg-card ring-1 ring-border/70 transition duration-200 hover:ring-primary/25 hover:shadow-[0_12px_28px_-18px_rgba(0,140,69,0.45)]"
    >
      <div className="relative aspect-[16/10] overflow-hidden bg-muted">
        <Image
          src={item.coverImageUrl}
          alt={item.title}
          fill
          sizes={OWNER_PRODUCT_IMAGE_SIZES}
          priority={priority}
          className="object-cover transition duration-500 group-hover:scale-[1.03]"
        />

        {item.hasVideo ? (
          <span className="absolute start-2 top-2 z-10 flex size-6 items-center justify-center rounded-full bg-black/55 backdrop-blur-sm">
            <Play size={11} className="fill-white text-white" />
          </span>
        ) : null}

        {hasDiscount ? (
          <span className="absolute end-2 top-2 z-10 rounded-full bg-rose-500 px-1.5 py-0.5 text-[10px] font-bold text-white">
            {item.discountPercent}%
          </span>
        ) : null}

        {item.promotionBadgeLabel &&
        badgeTone &&
        item.promotionTier !== PROMOTION_TIER.DISCOUNT ? (
          <span
            className={cn(
              "absolute start-2 top-2 z-10 inline-flex items-center gap-0.5 rounded-full px-1.5 py-0.5 text-[9px] font-bold",
              item.hasVideo && "top-9",
              promotionBadgeClassName(badgeTone),
            )}
          >
            {item.promotionTier === PROMOTION_TIER.QUICK_SALE ? <Zap size={10} /> : null}
            {item.promotionBadgeLabel}
          </span>
        ) : null}
      </div>

      <div className="flex flex-col gap-0.5 px-2.5 py-1.5 text-right">
        <h3 className="line-clamp-1 text-[12px] font-semibold leading-tight text-foreground">
          {item.title}
        </h3>

        <div className="flex items-center justify-between gap-2">
          <div className="min-w-0">
            {item.isNegotiable ? (
              <span className="text-[12px] font-bold text-foreground">توافقی</span>
            ) : hasDiscount ? (
              <div className="flex items-baseline gap-1.5">
                <span className="text-[12px] font-bold text-rose-600">
                  {item.discountedPriceLabel}
                </span>
                <span className="text-[10px] text-muted-foreground line-through">
                  {item.priceLabel}
                </span>
              </div>
            ) : (
              <span className="text-[12px] font-bold text-primary">
                {item.priceLabel}
                <span className="ms-1 text-[9px] font-medium text-muted-foreground">تومان</span>
              </span>
            )}
          </div>

          {item.cityName ? (
            <span className="inline-flex max-w-[40%] items-center gap-0.5 truncate text-[10px] text-muted-foreground">
              <MapPin size={10} className="shrink-0 opacity-70" />
              <span className="truncate">{item.cityName}</span>
            </span>
          ) : null}
        </div>
      </div>
    </Link>
  );
};

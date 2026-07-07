"use client";

import { Box, Play, Zap } from "lucide-react";
import Image from "next/image";
import { useRouter } from "next/navigation";

import {
  getPromotionBadgeTone,
  promotionBadgeClassName,
  PROMOTION_TIER,
} from "@/lib/listing-promotion";

import type { OwnerProductCardProps } from "@/features/home/components/landing-owner-products/components/owner-product-card/types";

const OWNER_PRODUCT_IMAGE_SIZES = "(max-width: 28rem) 44vw, 12rem";

export const OwnerProductCard = ({ item, priority = false }: OwnerProductCardProps) => {
  const router = useRouter();
  const hasDiscount =
    item.discountPercent != null && item.discountedPriceLabel != null;
  const badgeTone = item.promotionBadgeLabel
    ? getPromotionBadgeTone(item.promotionTier)
    : null;

  return (
    <button
      type="button"
      onClick={() => router.push(`/products/${item.id}`)}
      className="group flex h-[220px] w-full cursor-pointer flex-col overflow-hidden border border-gray-200 bg-white shadow-sm transition-all duration-300 hover:border-gray-300 hover:shadow-xl"
    >
      <div className="relative h-[120px] flex-shrink-0 overflow-hidden">
        <Image
          src={item.coverImageUrl}
          alt={item.title}
          fill
          sizes={OWNER_PRODUCT_IMAGE_SIZES}
          priority={priority}
          className="object-cover transition-transform duration-300 group-hover:scale-105"
        />

        {item.hasVideo && (
          <div className="absolute left-2 top-2 z-10 rounded-full bg-black/60 p-1 backdrop-blur-sm">
            <Play size={14} className="fill-white text-white" />
          </div>
        )}

        {hasDiscount && (
          <div className="absolute right-2 top-2 z-20 rounded-lg bg-gradient-to-r from-red-500 to-red-600 px-2 py-1 text-[10px] font-bold text-white shadow-lg">
            {item.discountPercent}% تخفیف
          </div>
        )}

        {item.promotionBadgeLabel &&
          badgeTone &&
          item.promotionTier !== PROMOTION_TIER.DISCOUNT && (
            <div
              className={`absolute left-2 top-2 z-20 inline-flex items-center gap-1 rounded-md px-2 py-1 text-[10px] font-bold ${promotionBadgeClassName(badgeTone)}`}
            >
              {item.promotionTier === PROMOTION_TIER.QUICK_SALE && (
                <Zap size={12} />
              )}
              {item.promotionBadgeLabel}
            </div>
          )}
      </div>

      <div className="flex flex-1 flex-col justify-between p-2.5">
        <h3 className="line-clamp-1 text-sm font-bold leading-tight text-gray-900">
          {item.title}
        </h3>

        <div className="flex items-center gap-1.5 text-xs text-gray-500">
          {item.weightLabel && (
            <div className="flex items-center gap-1">
              <Box className="flex-shrink-0 text-gray-400" size={12} />
              <span className="text-[11px] font-semibold text-gray-700">
                {item.weightLabel} {item.weightUnit}
              </span>
            </div>
          )}

          {item.weightLabel && item.cityName && (
            <span className="mx-0.5 text-gray-400">|</span>
          )}

          {item.cityName && (
            <span className="truncate text-[11px] font-semibold text-gray-700">
              {item.cityName}
            </span>
          )}
        </div>

        <div className="h-px bg-gradient-to-r from-transparent via-gray-200 to-transparent" />

        <div className="flex w-full items-end justify-between">
          <span className="text-xs font-semibold text-gray-700">قیمت:</span>
          {item.isNegotiable ? (
            <span className="text-xs font-bold text-gray-600">توافقی</span>
          ) : hasDiscount ? (
            <div className="flex flex-col items-end">
              <span className="text-xs text-gray-400 line-through">
                {item.priceLabel}
              </span>
              <div className="flex items-baseline gap-1">
                <span className="text-xs font-bold text-red-600">
                  {item.discountedPriceLabel}
                </span>
                <span className="text-[8px] text-gray-500">تومان</span>
              </div>
            </div>
          ) : (
            <div className="flex items-baseline gap-1">
              <span className="text-xs font-bold text-emerald-600">
                {item.priceLabel}
              </span>
              <span className="text-[8px] text-gray-500">تومان</span>
            </div>
          )}
        </div>
      </div>
    </button>
  );
};
